//! Lossless `NCW1` wardrobe container codec.
//!
//! Matches `people/wardrobe.js` (decoder) and `tools/wardrobe.mjs` (encoder)
//! byte for byte so the desktop shell can serve unpacked GLB bytes straight
//! from Rust without spending main-thread JS time in `DecompressionStream`.

use flate2::read::GzDecoder;
use flate2::write::GzEncoder;
use flate2::Compression;
use std::borrow::Cow;
use std::fmt;
use std::io::{Read, Write};

pub const GLB_MAGIC: [u8; 4] = *b"glTF";
pub const NCW1_MAGIC: [u8; 4] = *b"NCW1";
const GLB_BIN_CHUNK_TYPE: u32 = 0x004e_4942;
const MAX_DECOMPRESSED_BYTES: usize = 256 * 1024 * 1024;
const LRU_WINDOW: usize = 64;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Ncw1Error {
    UnrecognizedSignature,
    DecompressFailed(String),
    CompressFailed(String),
    OutputTooLarge,
    InvalidHeader,
    InvalidIndexRange,
    InvalidIndexReference,
}

impl fmt::Display for Ncw1Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::UnrecognizedSignature => f.write_str("Unrecognized wardrobe file"),
            Self::DecompressFailed(e) => write!(f, "Wardrobe gzip decode failed: {e}"),
            Self::CompressFailed(e) => write!(f, "Wardrobe gzip encode failed: {e}"),
            Self::OutputTooLarge => f.write_str("Wardrobe payload exceeds safety limit"),
            Self::InvalidHeader => f.write_str("Invalid wardrobe file"),
            Self::InvalidIndexRange => f.write_str("Invalid wardrobe index range"),
            Self::InvalidIndexReference => f.write_str("Invalid wardrobe index reference"),
        }
    }
}

impl std::error::Error for Ncw1Error {}

#[inline]
pub fn is_ncw1(bytes: &[u8]) -> bool {
    bytes.len() >= 4 && bytes[..4] == NCW1_MAGIC
}

#[inline]
pub fn is_glb(bytes: &[u8]) -> bool {
    bytes.len() >= 4 && bytes[..4] == GLB_MAGIC
}

/// Unpack an `NCW1` container into raw `glTF` binary bytes.
/// Ordinary GLBs pass through without allocation (`Cow::Borrowed`).
pub fn unpack_wardrobe(input: &[u8]) -> Result<Cow<'_, [u8]>, Ncw1Error> {
    if input.len() < 4 {
        return Err(Ncw1Error::UnrecognizedSignature);
    }
    if is_glb(input) {
        return Ok(Cow::Borrowed(input));
    }
    if !is_ncw1(input) {
        return Err(Ncw1Error::UnrecognizedSignature);
    }

    let decoder = GzDecoder::new(&input[4..]);
    let mut bytes = Vec::new();
    decoder
        .take((MAX_DECOMPRESSED_BYTES as u64) + 1)
        .read_to_end(&mut bytes)
        .map_err(|e| Ncw1Error::DecompressFailed(e.to_string()))?;

    if bytes.len() > MAX_DECOMPRESSED_BYTES {
        return Err(Ncw1Error::OutputTooLarge);
    }
    if bytes.len() < 20 || bytes[..4] != GLB_MAGIC {
        return Err(Ncw1Error::InvalidHeader);
    }

    let size = read_u32_le(&bytes, 8) as usize;
    if size < 20 || size > bytes.len() || !(bytes.len() - size).is_multiple_of(12) {
        return Err(Ncw1Error::InvalidHeader);
    }

    let mut end = 20usize;
    let mut at = size;
    while at < bytes.len() {
        let offset = read_u32_le(&bytes, at) as usize;
        let count = read_u32_le(&bytes, at + 4) as usize;
        let width = read_u32_le(&bytes, at + 8) as usize;
        at += 12;

        if width != 2 && width != 4 {
            return Err(Ncw1Error::InvalidIndexRange);
        }
        let byte_len = count
            .checked_mul(width)
            .ok_or(Ncw1Error::InvalidIndexRange)?;
        let range_end = offset
            .checked_add(byte_len)
            .ok_or(Ncw1Error::InvalidIndexRange)?;
        if offset < end || range_end > size {
            return Err(Ncw1Error::InvalidIndexRange);
        }
        end = range_end;

        let planes = &mut bytes[offset..range_end];
        let mut indices = vec![0u8; byte_len];
        let mut value: u32 = 0;

        for i in 0..count {
            let mut code = u32::from(planes[i]) | (u32::from(planes[count + i]) << 8);
            if width == 4 {
                code |= (u32::from(planes[2 * count + i]) << 16)
                    | (u32::from(planes[3 * count + i]) << 24);
            }
            if (code as usize) < LRU_WINDOW {
                let back = code as usize;
                if back >= i {
                    return Err(Ncw1Error::InvalidIndexReference);
                }
                let prev_off = (i - back - 1) * width;
                value = if width == 2 {
                    u32::from(u16::from_le_bytes([
                        indices[prev_off],
                        indices[prev_off + 1],
                    ]))
                } else {
                    u32::from_le_bytes([
                        indices[prev_off],
                        indices[prev_off + 1],
                        indices[prev_off + 2],
                        indices[prev_off + 3],
                    ])
                };
            } else {
                let z = code - (LRU_WINDOW as u32);
                let delta = (z >> 1) ^ (0u32.wrapping_sub(z & 1));
                value = value.wrapping_add(delta);
            }

            let out_off = i * width;
            if width == 2 {
                indices[out_off..out_off + 2].copy_from_slice(&(value as u16).to_le_bytes());
            } else {
                indices[out_off..out_off + 4].copy_from_slice(&value.to_le_bytes());
            }
        }
        planes.copy_from_slice(&indices);
    }

    bytes.truncate(size);
    Ok(Cow::Owned(bytes))
}

#[derive(Debug, Clone, Copy)]
struct IndexRange {
    offset: usize,
    count: usize,
    width: usize,
}

fn find_index_ranges(bytes: &[u8]) -> Vec<IndexRange> {
    if bytes.len() < 28 || !is_glb(bytes) {
        return Vec::new();
    }
    let json_len = read_u32_le(bytes, 12) as usize;
    let Some(json_end) = 20usize.checked_add(json_len) else {
        return Vec::new();
    };
    let Some(base) = json_end.checked_add(8) else {
        return Vec::new();
    };
    if base > bytes.len() || read_u32_le(bytes, json_end + 4) != GLB_BIN_CHUNK_TYPE {
        return Vec::new();
    }
    let bin_len = read_u32_le(bytes, json_end) as usize;
    let bin_end = bytes.len().min(base.saturating_add(bin_len));

    let Ok(json): Result<serde_json::Value, _> = serde_json::from_slice(&bytes[20..json_end])
    else {
        return Vec::new();
    };
    let (Some(meshes), Some(accessors), Some(views)) = (
        json.get("meshes").and_then(|v| v.as_array()),
        json.get("accessors").and_then(|v| v.as_array()),
        json.get("bufferViews").and_then(|v| v.as_array()),
    ) else {
        return Vec::new();
    };

    let mut ranges = Vec::new();
    for mesh in meshes {
        let Some(primitives) = mesh.get("primitives").and_then(|v| v.as_array()) else {
            continue;
        };
        for prim in primitives {
            let Some(acc_idx) = prim.get("indices").and_then(|v| v.as_u64()) else {
                continue;
            };
            let Some(a) = accessors.get(acc_idx as usize) else {
                continue;
            };
            if a.get("type").and_then(|v| v.as_str()) != Some("SCALAR") {
                continue;
            }
            if a.get("sparse").is_some_and(|v| !v.is_null()) {
                continue;
            }
            let count = a.get("count").and_then(|v| v.as_u64()).unwrap_or(0) as usize;
            if count < 64 {
                continue;
            }
            let width = match a.get("componentType").and_then(|v| v.as_u64()) {
                Some(5123) => 2,
                Some(5125) => 4,
                _ => continue,
            };
            let Some(view_idx) = a.get("bufferView").and_then(|v| v.as_u64()) else {
                continue;
            };
            let Some(view) = views.get(view_idx as usize) else {
                continue;
            };
            if view.get("buffer").and_then(|v| v.as_u64()) != Some(0) {
                continue;
            }
            let stride = view.get("byteStride").and_then(|v| v.as_u64()).unwrap_or(0) as usize;
            if stride != 0 && stride != width {
                continue;
            }
            let view_offset = view.get("byteOffset").and_then(|v| v.as_u64()).unwrap_or(0) as usize;
            let view_len = view.get("byteLength").and_then(|v| v.as_u64()).unwrap_or(0) as usize;
            let acc_offset = a.get("byteOffset").and_then(|v| v.as_u64()).unwrap_or(0) as usize;
            let Some(length) = count.checked_mul(width) else {
                continue;
            };
            let Some(offset) = base
                .checked_add(view_offset)
                .and_then(|o| o.checked_add(acc_offset))
            else {
                continue;
            };
            if offset < base
                || offset.saturating_add(length) > bin_end
                || acc_offset.saturating_add(length) > view_len
            {
                continue;
            }
            ranges.push(IndexRange {
                offset,
                count,
                width,
            });
        }
    }
    ranges.sort_by_key(|r| r.offset);
    ranges
}

fn encode_index_planes(bytes: &[u8], range: IndexRange) -> Option<Vec<u8>> {
    let IndexRange {
        offset,
        count,
        width,
    } = range;
    let mut planes = vec![0u8; count * width];
    let shift = 32 - width * 8;
    let max_code: u64 = 1u64 << (8 * width);
    let mut previous: u32 = 0;

    for i in 0..count {
        let value = read_uint_le(bytes, offset + i * width, width);
        let mut code = 0usize;
        while code < LRU_WINDOW && code < i {
            let prev = read_uint_le(bytes, offset + (i - code - 1) * width, width);
            if prev == value {
                break;
            }
            code += 1;
        }
        let encoded = if code == LRU_WINDOW || code == i {
            let diff = value.wrapping_sub(previous) as i32;
            let signed = (diff << shift) >> shift;
            let zigzag = ((signed << 1) ^ (signed >> 31)) as u32;
            let candidate = (LRU_WINDOW as u64) + u64::from(zigzag);
            if candidate >= max_code {
                return None;
            }
            candidate as u32
        } else {
            code as u32
        };

        for j in 0..width {
            planes[j * count + i] = (encoded >> (8 * j)) as u8;
        }
        previous = value;
    }
    Some(planes)
}

/// Pack a raw GLB into Nocturne's lossless `NCW1` container format.
pub fn pack_wardrobe(input: &[u8]) -> Result<Vec<u8>, Ncw1Error> {
    let mut payload = input.to_vec();
    let mut trailing = Vec::new();
    let mut end = 0usize;

    for range in find_index_ranges(&payload) {
        if range.offset < end {
            continue;
        }
        let Some(planes) = encode_index_planes(&payload, range) else {
            continue;
        };
        payload[range.offset..range.offset + planes.len()].copy_from_slice(&planes);
        end = range.offset + planes.len();
        trailing.extend_from_slice(&(range.offset as u32).to_le_bytes());
        trailing.extend_from_slice(&(range.count as u32).to_le_bytes());
        trailing.extend_from_slice(&(range.width as u32).to_le_bytes());
    }

    let mut out = Vec::with_capacity(4 + input.len() / 2);
    out.extend_from_slice(&NCW1_MAGIC);
    let mut encoder = GzEncoder::new(out, Compression::best());
    encoder
        .write_all(&payload)
        .and_then(|()| encoder.write_all(&trailing))
        .map_err(|e| Ncw1Error::CompressFailed(e.to_string()))?;
    encoder
        .finish()
        .map_err(|e| Ncw1Error::CompressFailed(e.to_string()))
}

#[inline]
fn read_u32_le(bytes: &[u8], offset: usize) -> u32 {
    u32::from_le_bytes([
        bytes[offset],
        bytes[offset + 1],
        bytes[offset + 2],
        bytes[offset + 3],
    ])
}

#[inline]
fn read_uint_le(bytes: &[u8], offset: usize, width: usize) -> u32 {
    if width == 2 {
        u32::from(u16::from_le_bytes([bytes[offset], bytes[offset + 1]]))
    } else {
        read_u32_le(bytes, offset)
    }
}
