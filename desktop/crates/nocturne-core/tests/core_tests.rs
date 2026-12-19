use nocturne_core::http_util::{mime_type_for, parse_range_header, sanitize_asset_path, ByteRange};
use nocturne_core::ncw1::{is_glb, is_ncw1, pack_wardrobe, unpack_wardrobe, Ncw1Error};
use nocturne_core::pcm_bank::{
    build_startup_bank, render_note, render_room, startup_voice_ids, ROOM_RATE, SAMPLE_RATE,
};
use nocturne_core::preflight::{check_assets, locate_repo_root, validate_asset_bytes};
use std::borrow::Cow;
use std::path::Path;

/// Mirrors the fixture generator in `tests/wardrobe.test.mjs` so Rust and JS
/// codecs stay bit-for-bit compatible across 16-bit and 32-bit triangle indices.
fn build_glb_fixture(width: usize, overflow: bool) -> Vec<u8> {
    let count = 256usize;
    let mut bin = vec![0xa5u8; count * width + 36];
    let max_val: u64 = (1u64 << (8 * width)) - 1;
    for i in 0..count {
        let value = if i % 3 != 0 { (i * 9) as u64 } else { max_val };
        let off = 20 + i * width;
        if width == 2 {
            bin[off..off + 2].copy_from_slice(&(value as u16).to_le_bytes());
        } else {
            bin[off..off + 4].copy_from_slice(&(value as u32).to_le_bytes());
        }
    }
    if overflow {
        let high = 1u64 << (8 * width - 1);
        if width == 2 {
            bin[20..22].copy_from_slice(&(high as u16).to_le_bytes());
        } else {
            bin[20..24].copy_from_slice(&(high as u32).to_le_bytes());
        }
    }

    let component_type = if width == 2 { 5123 } else { 5125 };
    let mut json = format!(
        r#"{{"asset":{{"version":"2.0"}},"buffers":[{{"byteLength":{}}}],"bufferViews":[{{"buffer":0,"byteOffset":16,"byteLength":{}}}],"accessors":[{{"bufferView":0,"byteOffset":4,"type":"SCALAR","componentType":{},"count":{}}}],"meshes":[{{"primitives":[{{"indices":0}},{{"indices":0}}]}}]}}"#,
        bin.len(),
        count * width + 4,
        component_type,
        count
    );
    while !json.len().is_multiple_of(4) {
        json.push(' ');
    }

    let total_len = 28 + json.len() + bin.len();
    let mut glb = Vec::with_capacity(total_len);
    glb.extend_from_slice(b"glTF");
    glb.extend_from_slice(&2u32.to_le_bytes());
    glb.extend_from_slice(&(total_len as u32).to_le_bytes());
    glb.extend_from_slice(&(json.len() as u32).to_le_bytes());
    glb.extend_from_slice(b"JSON");
    glb.extend_from_slice(json.as_bytes());
    glb.extend_from_slice(&(bin.len() as u32).to_le_bytes());
    glb.extend_from_slice(b"BIN\0");
    glb.extend_from_slice(&bin);
    glb
}

#[test]
fn ncw1_round_trips_16_and_32_bit_indices_and_passes_through_glb() {
    for width in [2usize, 4] {
        for overflow in [false, true] {
            let raw = build_glb_fixture(width, overflow);
            assert!(is_glb(&raw));

            let passthrough = unpack_wardrobe(&raw).expect("glb passthrough");
            assert!(matches!(passthrough, Cow::Borrowed(_)));
            assert_eq!(passthrough.as_ref(), raw.as_slice());

            let packed = pack_wardrobe(&raw).expect("pack");
            assert!(is_ncw1(&packed));

            let unpacked = unpack_wardrobe(&packed).expect("unpack");
            assert_eq!(unpacked.as_ref(), raw.as_slice());
        }
    }
}

#[test]
fn ncw1_rejects_bad_magic_and_truncation() {
    assert_eq!(
        unpack_wardrobe(&[0u8; 16]),
        Err(Ncw1Error::UnrecognizedSignature)
    );
    let packed = pack_wardrobe(&build_glb_fixture(2, false)).expect("pack");
    assert!(unpack_wardrobe(&packed[..packed.len() - 8]).is_err());
}

#[test]
fn http_sanitize_blocks_traversal_and_resolves_root() {
    for path in ["/C%3A/file", "/%00", "/..%20/file", "/foo%5Cbar"] {
        assert_eq!(sanitize_asset_path(path), None);
    }
    assert_eq!(sanitize_asset_path("/"), Some("index.html".to_string()));
    assert_eq!(
        sanitize_asset_path("/assets/band/sax69.mp3?v=1"),
        Some("assets/band/sax69.mp3".to_string())
    );
    assert_eq!(sanitize_asset_path("/../secret"), None);
    assert_eq!(sanitize_asset_path("/%2e%2e/secret"), None);
    assert_eq!(sanitize_asset_path("/a\\b\\..\\c"), None);
    assert_eq!(sanitize_asset_path("/assets/foo\0.js"), None);
}

#[test]
fn http_range_parsing_covers_video_requests() {
    assert_eq!(
        parse_range_header("bytes=0-99", 1000),
        Ok(Some(ByteRange {
            start: 0,
            end_inclusive: 99
        }))
    );
    assert_eq!(
        parse_range_header("bytes=500-", 1000),
        Ok(Some(ByteRange {
            start: 500,
            end_inclusive: 999
        }))
    );
    assert_eq!(
        parse_range_header("bytes=-100", 1000),
        Ok(Some(ByteRange {
            start: 900,
            end_inclusive: 999
        }))
    );
    assert_eq!(parse_range_header("bytes=1000-", 1000), Err(()));
    assert_eq!(parse_range_header("bytes=200-100", 1000), Err(()));
    assert_eq!(mime_type_for("city/matinee.mp4"), "video/mp4");
    assert_eq!(mime_type_for("assets/band/sax69.mp3"), "audio/mpeg");
    assert_eq!(
        mime_type_for("render/inversion.bin"),
        "application/octet-stream"
    );
}

#[test]
fn preflight_validates_formats_and_detects_missing_private_inputs() {
    let glb = build_glb_fixture(2, false);
    assert!(validate_asset_bytes("people/test.glb", &glb));
    assert!(!validate_asset_bytes(
        "people/test.glb",
        b"version https://git-lfs.github.com/spec/v1\n"
    ));
    assert!(validate_asset_bytes(
        "people/curves.js",
        b"export const x = new Int16Array([1]);"
    ));
    assert!(!validate_asset_bytes(
        "people/curves.js",
        b"const exported = 1;"
    ));
    let mut mp3 = vec![0u8; 256];
    mp3[..3].copy_from_slice(b"ID3");
    assert!(validate_asset_bytes("assets/a.mp3", &mp3));
    assert!(!validate_asset_bytes("assets/a.mp3", b"short"));

    let manifest_dir = Path::new(env!("CARGO_MANIFEST_DIR"));
    let repo_root = locate_repo_root(manifest_dir).expect("locate repo root");
    let report = check_assets(&repo_root, false).expect("check assets");
    assert_eq!(report.manifest_count, 28);
    assert!(!report.ok || report.present_count == 28);
}

#[test]
fn pcm_bank_matches_expected_lengths_and_finite_samples() {
    let whistle = render_note("whistle", 60, SAMPLE_RATE);
    assert_eq!(
        whistle.len(),
        (2.78f64 * SAMPLE_RATE as f64).ceil() as usize
    );
    assert!(whistle.iter().all(|s| s.is_finite()));
    assert!(whistle.iter().any(|s| s.abs() > 0.05));

    let [l, r] = render_room(ROOM_RATE);
    let expected = (ROOM_RATE as f64 * 1.68).round() as usize;
    assert_eq!(l.len(), expected);
    assert_eq!(r.len(), expected);

    let bank = build_startup_bank();
    let ids = startup_voice_ids();
    assert_eq!(bank.len(), ids.len());
    for id in ids {
        let bytes = bank.get(&id).expect("voice present");
        assert!(!bytes.is_empty());
        assert!(bytes.len().is_multiple_of(4));
    }
}
