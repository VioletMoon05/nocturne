//! MIME types, HTTP `Range` parsing (for `city/matinee.mp4`), and Patch-equivalent
//! cross-origin isolation / security headers for the offline custom protocol.

/// Strict security headers mirroring Patch's game sandbox.
/// Prevents accidental external network requests while keeping WebGL 2,
/// Web Audio, `DecompressionStream`, Workers, and blob URLs working offline.
pub const SECURITY_HEADERS: &[(&str, &str)] = &[
    ("Cross-Origin-Opener-Policy", "same-origin"),
    ("Cross-Origin-Embedder-Policy", "require-corp"),
    ("Cross-Origin-Resource-Policy", "same-origin"),
    ("X-Content-Type-Options", "nosniff"),
    ("Referrer-Policy", "no-referrer"),
    (
        "Content-Security-Policy",
        "default-src 'self' blob: data:; \
         script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; \
         style-src 'self' 'unsafe-inline'; \
         img-src 'self' blob: data:; \
         media-src 'self' blob: data:; \
         font-src 'self' data:; \
         worker-src 'self' blob:; \
         connect-src 'self' blob: data:; \
         object-src 'none'; \
         base-uri 'self'",
    ),
];

/// Map a relative asset path to its exact MIME type.
pub fn mime_type_for(path: &str) -> &'static str {
    let lower = path.to_ascii_lowercase();
    let ext = lower.rsplit('.').next().unwrap_or("");
    match ext {
        "html" | "htm" => "text/html; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "txt" => "text/plain; charset=utf-8",
        "svg" => "image/svg+xml",
        "webp" => "image/webp",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "ico" => "image/x-icon",
        "mp3" => "audio/mpeg",
        "wav" => "audio/wav",
        "ogg" => "audio/ogg",
        "mp4" => "video/mp4",
        "webm" => "video/webm",
        "woff" => "font/woff",
        "woff2" => "font/woff2",
        "ttf" => "font/ttf",
        "otf" => "font/otf",
        "glb" => "model/gltf-binary",
        "gltf" => "model/gltf+json",
        "wasm" => "application/wasm",
        "bin" | "f32" => "application/octet-stream",
        _ => "application/octet-stream",
    }
}

/// Normalize a request URI path into a safe relative forward-slash asset key.
/// Returns `None` for directory traversal attempts (`..`, NUL, backslashes).
pub fn sanitize_asset_path(raw_path: &str) -> Option<String> {
    let without_query = raw_path.split(['?', '#']).next().unwrap_or("");
    let trimmed = without_query.trim_start_matches('/');
    if trimmed.is_empty() {
        return Some("index.html".to_string());
    }
    if trimmed.contains('\0') {
        return None;
    }
    let decoded = percent_decode(trimmed)?;
    if decoded.contains(['\\', ':', '\0']) {
        return None;
    }
    let normalized = decoded;
    if normalized.starts_with('/') {
        return None;
    }
    for segment in normalized.split('/') {
        if segment.ends_with(['.', ' ']) || segment.is_empty() {
            return None;
        }
    }
    Some(normalized)
}

fn percent_decode(input: &str) -> Option<String> {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' {
            if i + 2 >= bytes.len() {
                return None;
            }
            let hi = hex_val(bytes[i + 1])?;
            let lo = hex_val(bytes[i + 2])?;
            out.push((hi << 4) | lo);
            i += 3;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8(out).ok()
}

#[inline]
fn hex_val(b: u8) -> Option<u8> {
    match b {
        b'0'..=b'9' => Some(b - b'0'),
        b'a'..=b'f' => Some(b - b'a' + 10),
        b'A'..=b'F' => Some(b - b'A' + 10),
        _ => None,
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ByteRange {
    pub start: usize,
    pub end_inclusive: usize,
}

impl ByteRange {
    pub fn len(self) -> usize {
        self.end_inclusive - self.start + 1
    }

    pub fn is_empty(self) -> bool {
        self.end_inclusive < self.start
    }

    pub fn content_range_header(self, total_len: usize) -> String {
        format!("bytes {}-{}/{}", self.start, self.end_inclusive, total_len)
    }
}

/// Parse a single HTTP `Range: bytes=start-end` header against `total_len`.
/// Returns `Ok(None)` when the header is missing or non-byte,
/// `Ok(Some(range))` when satisfiable, and `Err(())` for HTTP 416.
pub fn parse_range_header(header_value: &str, total_len: usize) -> Result<Option<ByteRange>, ()> {
    let trimmed = header_value.trim();
    let Some(spec) = trimmed.strip_prefix("bytes=") else {
        return Ok(None);
    };
    if total_len == 0 {
        return Err(());
    }
    let first = spec.split(',').next().unwrap_or("").trim();
    let Some((start_s, end_s)) = first.split_once('-') else {
        return Err(());
    };
    if start_s.is_empty() && end_s.is_empty() {
        return Err(());
    }
    if start_s.is_empty() {
        // Suffix range: bytes=-N
        let suffix: usize = end_s.parse().map_err(|_| ())?;
        if suffix == 0 {
            return Err(());
        }
        let start = total_len.saturating_sub(suffix);
        return Ok(Some(ByteRange {
            start,
            end_inclusive: total_len - 1,
        }));
    }
    let start: usize = start_s.parse().map_err(|_| ())?;
    if start >= total_len {
        return Err(());
    }
    let end_inclusive = if end_s.is_empty() {
        total_len - 1
    } else {
        let parsed: usize = end_s.parse().map_err(|_| ())?;
        if parsed < start {
            return Err(());
        }
        parsed.min(total_len - 1)
    };
    Ok(Some(ByteRange {
        start,
        end_inclusive,
    }))
}
