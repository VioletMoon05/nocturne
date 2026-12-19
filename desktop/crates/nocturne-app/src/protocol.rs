//! Offline custom protocol handler (`nocturne://` -> `https://nocturne.localhost/`).
//!
//! Serves either an embedded `dist/` bundle (`--features embed-dist`), a local
//! `dist/` folder, or the Art Deco preflight diagnostic view when `dist/` has not
//! been built yet. Transparently unpacks `NCW1` wardrobe buffers in native Rust
//! (cached in memory and pre-warmed in parallel) and supports HTTP `Range` for
//! `city/matinee.mp4`.

use crate::fallback::render_missing_dist_html;
use http::{header, Request, Response, StatusCode};
use nocturne_core::http_util::{
    mime_type_for, parse_range_header, sanitize_asset_path, SECURITY_HEADERS,
};
use nocturne_core::ncw1::{is_ncw1, unpack_wardrobe};
use nocturne_core::pcm_bank::{build_startup_bank, startup_voice_ids, ROOM_RATE, SAMPLE_RATE};
use nocturne_core::preflight::PreflightReport;
use std::borrow::Cow;
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::sync::{Arc, Condvar, Mutex, RwLock};
use std::thread;

#[cfg(feature = "embed-dist")]
#[derive(rust_embed::RustEmbed)]
#[folder = "../../../dist/"]
struct EmbeddedDist;

pub enum DistSource {
    #[cfg(feature = "embed-dist")]
    Embedded,
    Filesystem(PathBuf),
    Fallback {
        searched: Vec<String>,
    },
}

impl DistSource {
    pub fn mode_label(&self) -> &'static str {
        match self {
            #[cfg(feature = "embed-dist")]
            Self::Embedded => "embedded",
            Self::Filesystem(_) => "filesystem",
            Self::Fallback { .. } => "fallback",
        }
    }

    pub fn read_raw(&self, rel_path: &str) -> Option<Cow<'static, [u8]>> {
        match self {
            #[cfg(feature = "embed-dist")]
            Self::Embedded => EmbeddedDist::get(rel_path).map(|f| f.data),
            Self::Filesystem(root) => {
                let root = root.canonicalize().ok()?;
                let candidate = root.join(rel_path).canonicalize().ok()?;
                if !candidate.starts_with(&root) {
                    return None;
                }
                if !candidate.is_file() {
                    return None;
                }
                fs::read(candidate).ok().map(Cow::Owned)
            }
            Self::Fallback { .. } => None,
        }
    }

    /// Collect candidate `.bin` wardrobe paths for parallel pre-warming.
    pub fn list_bin_assets(&self) -> Vec<String> {
        match self {
            #[cfg(feature = "embed-dist")]
            Self::Embedded => EmbeddedDist::iter()
                .filter(|p| p.ends_with(".bin"))
                .map(|p| p.into_owned())
                .collect(),
            Self::Filesystem(root) => {
                let mut found = Vec::new();
                collect_bins(root, root, &mut found);
                found
            }
            Self::Fallback { .. } => Vec::new(),
        }
    }
}

fn collect_bins(root: &PathBuf, dir: &PathBuf, out: &mut Vec<String>) {
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_symlink() {
            continue;
        }
        if path.is_dir() {
            collect_bins(root, &path, out);
        } else if path.extension().and_then(|e| e.to_str()) == Some("bin") {
            if let Ok(rel) = path.strip_prefix(root) {
                let normalized = rel.to_string_lossy().replace('\\', "/");
                out.push(normalized);
            }
        }
    }
}

// Reuse workers across asset requests and keep WebView2's UI thread free.
pub fn request_pool(
    state: Arc<ProtocolState>,
) -> impl Fn(Request<Vec<u8>>, wry::RequestAsyncResponder) {
    let (tx, rx) = std::sync::mpsc::channel::<(Request<Vec<u8>>, wry::RequestAsyncResponder)>();
    let rx = Arc::new(Mutex::new(rx));
    for _ in 0..4 {
        let rx = rx.clone();
        let state = state.clone();
        thread::spawn(move || loop {
            let job = rx.lock().unwrap().recv();
            let Ok((request, responder)) = job else { break };
            responder.respond(state.handle(request));
        });
    }
    move |request, responder| {
        let _ = tx.send((request, responder));
    }
}

pub struct PcmState {
    bank: Option<HashMap<String, Arc<Vec<u8>>>>,
    ready: bool,
}

pub struct ProtocolState {
    pub source: DistSource,
    pub preflight: Option<PreflightReport>,
    pub ncw1_cache: RwLock<HashMap<String, Arc<Vec<u8>>>>,
    pub pcm: Mutex<PcmState>,
    pub pcm_ready: Condvar,
}

impl ProtocolState {
    pub fn new(source: DistSource, preflight: Option<PreflightReport>) -> Arc<Self> {
        let state = Arc::new(Self {
            source,
            preflight,
            ncw1_cache: RwLock::new(HashMap::new()),
            pcm: Mutex::new(PcmState {
                bank: None,
                ready: false,
            }),
            pcm_ready: Condvar::new(),
        });

        if matches!(state.source, DistSource::Fallback { .. }) {
            return state;
        }
        // Pre-synthesize procedural PCM voices on a background thread so cold start
        // never blocks the WebView2 UI thread or JS audio worker.
        let pcm_state = Arc::clone(&state);
        thread::Builder::new()
            .name("nocturne-pcm-synth".into())
            .spawn(move || {
                let raw = build_startup_bank();
                let wrapped: HashMap<String, Arc<Vec<u8>>> =
                    raw.into_iter().map(|(k, v)| (k, Arc::new(v))).collect();
                if let Ok(mut guard) = pcm_state.pcm.lock() {
                    guard.bank = Some(wrapped);
                    guard.ready = true;
                    pcm_state.pcm_ready.notify_all();
                }
            })
            .ok();

        // Pre-unpack any NCW1 wardrobe buffers in parallel right on launch.
        let bin_paths = state.source.list_bin_assets();
        if !bin_paths.is_empty() {
            let warm_state = Arc::clone(&state);
            thread::Builder::new()
                .name("nocturne-ncw1-warm".into())
                .spawn(move || {
                    let threads = thread::available_parallelism()
                        .map(|n| n.get().min(6))
                        .unwrap_or(2)
                        .max(1);
                    let chunk = bin_paths.len().div_ceil(threads);
                    thread::scope(|s| {
                        for slice in bin_paths.chunks(chunk) {
                            let st = Arc::clone(&warm_state);
                            s.spawn(move || {
                                for rel in slice {
                                    let _ = st.get_unpacked_if_ncw1(rel);
                                }
                            });
                        }
                    });
                })
                .ok();
        }

        state
    }

    pub fn get_unpacked_if_ncw1(&self, rel_path: &str) -> Option<Arc<Vec<u8>>> {
        if let Ok(cache) = self.ncw1_cache.read() {
            if let Some(hit) = cache.get(rel_path) {
                return Some(Arc::clone(hit));
            }
        }
        let raw = self.source.read_raw(rel_path)?;
        if !is_ncw1(&raw) {
            return None;
        }
        let decoded = unpack_wardrobe(&raw).ok()?;
        let arc = Arc::new(decoded.into_owned());
        if let Ok(mut cache) = self.ncw1_cache.write() {
            cache.insert(rel_path.to_string(), Arc::clone(&arc));
        }
        Some(arc)
    }

    pub fn wait_for_pcm(&self, id: &str) -> Option<Arc<Vec<u8>>> {
        let mut guard = self.pcm.lock().ok()?;
        if matches!(self.source, DistSource::Fallback { .. }) {
            return None;
        }
        guard = self
            .pcm_ready
            .wait_timeout_while(guard, std::time::Duration::from_secs(5), |g| !g.ready)
            .ok()?
            .0;
        guard.bank.as_ref()?.get(id).map(Arc::clone)
    }

    pub fn handle(&self, request: Request<Vec<u8>>) -> Response<Cow<'static, [u8]>> {
        let uri_path = request.uri().path();
        if let Some(resp) = self.handle_internal_route(uri_path) {
            return resp;
        }

        let Some(rel_path) = sanitize_asset_path(uri_path) else {
            return text_response(StatusCode::BAD_REQUEST, "Invalid asset path");
        };

        if matches!(self.source, DistSource::Fallback { .. }) && rel_path == "index.html" {
            let searched = match &self.source {
                DistSource::Fallback { searched } => searched.clone(),
                _ => Vec::new(),
            };
            let html = render_missing_dist_html(
                self.preflight.as_ref(),
                &searched,
                startup_voice_ids().len(),
            );
            return build_response(
                StatusCode::OK,
                "text/html; charset=utf-8",
                Cow::Owned(html.into_bytes()),
                &[],
            );
        }

        // Fast path: serve unpacked GLB bytes directly from Rust NCW1 cache.
        if rel_path.ends_with(".bin") {
            if let Some(unpacked) = self.get_unpacked_if_ncw1(&rel_path) {
                return serve_bytes_with_range(
                    &request,
                    "model/gltf-binary",
                    Cow::Owned(unpacked.as_slice().to_vec()),
                    &[
                        ("X-Nocturne-Unpacked", "ncw1-rust"),
                        ("Cache-Control", "public, max-age=31536000, immutable"),
                    ],
                );
            }
        }

        let Some(raw) = self.source.read_raw(&rel_path) else {
            return text_response(StatusCode::NOT_FOUND, "Not found");
        };

        let mime = mime_type_for(&rel_path);
        let cache = if rel_path == "index.html" {
            "no-cache"
        } else {
            "public, max-age=3600"
        };
        serve_bytes_with_range(&request, mime, raw, &[("Cache-Control", cache)])
    }

    fn handle_internal_route(&self, uri_path: &str) -> Option<Response<Cow<'static, [u8]>>> {
        match uri_path {
            "/__nocturne/wind" => Some(build_response(
                StatusCode::OK,
                "application/octet-stream",
                Cow::Owned(nocturne_core::wind::wind_tile()),
                &[("Cache-Control", "no-store")],
            )),
            "/__nocturne/status" => {
                let ncw1_cached = self.ncw1_cache.read().map(|m| m.len()).unwrap_or(0);
                let (pcm_ready, pcm_count) = self
                    .pcm
                    .lock()
                    .map(|g| (g.ready, g.bank.as_ref().map(|b| b.len()).unwrap_or(0)))
                    .unwrap_or((false, 0));
                let payload = serde_json::json!({
                    "runtime": "rust-wry",
                    "version": env!("CARGO_PKG_VERSION"),
                    "distMode": self.source.mode_label(),
                    "ncw1Cached": ncw1_cached,
                    "pcmReady": pcm_ready,
                    "pcmCount": pcm_count,
                    "pcmTotal": startup_voice_ids().len(),
                    "preflight": self.preflight,
                });
                let body = serde_json::to_vec(&payload).unwrap_or_else(|_| b"{}".to_vec());
                Some(build_response(
                    StatusCode::OK,
                    "application/json; charset=utf-8",
                    Cow::Owned(body),
                    &[("Cache-Control", "no-store")],
                ))
            }
            "/__nocturne/preflight" => {
                let body = serde_json::to_vec(&self.preflight).unwrap_or_else(|_| b"null".to_vec());
                Some(build_response(
                    StatusCode::OK,
                    "application/json; charset=utf-8",
                    Cow::Owned(body),
                    &[("Cache-Control", "no-store")],
                ))
            }
            "/__nocturne/pcm-ids" => {
                let body =
                    serde_json::to_vec(&startup_voice_ids()).unwrap_or_else(|_| b"[]".to_vec());
                Some(build_response(
                    StatusCode::OK,
                    "application/json; charset=utf-8",
                    Cow::Owned(body),
                    &[("Cache-Control", "no-store")],
                ))
            }
            _ if uri_path.starts_with("/__nocturne/pcm/") => {
                let id = &uri_path["/__nocturne/pcm/".len()..];
                let bytes = self.wait_for_pcm(id)?;
                let rate = if id.starts_with("room") {
                    ROOM_RATE
                } else {
                    SAMPLE_RATE
                };
                let rate_s = rate.to_string();
                let mut builder = Response::builder()
                    .status(StatusCode::OK)
                    .header(header::CONTENT_TYPE, "application/octet-stream")
                    .header(header::CACHE_CONTROL, "public, max-age=3600")
                    .header("X-Nocturne-Sample-Rate", rate_s);
                for (k, v) in SECURITY_HEADERS {
                    builder = builder.header(*k, *v);
                }
                builder.body(Cow::Owned(bytes.as_slice().to_vec())).ok()
            }
            _ => None,
        }
    }
}

pub(crate) fn serve_bytes_with_range(
    request: &Request<Vec<u8>>,
    mime: &str,
    data: Cow<'static, [u8]>,
    extra_headers: &[(&str, &str)],
) -> Response<Cow<'static, [u8]>> {
    let total = data.len();
    if let Some(range_raw) = request
        .headers()
        .get(header::RANGE)
        .and_then(|v| v.to_str().ok())
    {
        match parse_range_header(range_raw, total) {
            Ok(Some(range)) => {
                let content_range = range.content_range_header(total);
                let bounds = range.start..=range.end_inclusive;
                let slice = match data {
                    Cow::Borrowed(bytes) => Cow::Borrowed(&bytes[bounds]),
                    Cow::Owned(bytes) => Cow::Owned(bytes[bounds].to_vec()),
                };
                let mut builder = Response::builder()
                    .status(StatusCode::PARTIAL_CONTENT)
                    .header(header::CONTENT_TYPE, mime)
                    .header(header::ACCEPT_RANGES, "bytes")
                    .header(header::CONTENT_RANGE, content_range)
                    .header(header::CONTENT_LENGTH, slice.len().to_string());
                for (k, v) in SECURITY_HEADERS {
                    builder = builder.header(*k, *v);
                }
                for (k, v) in extra_headers {
                    builder = builder.header(*k, *v);
                }
                return builder.body(slice).unwrap_or_else(|_| {
                    text_response(StatusCode::INTERNAL_SERVER_ERROR, "Response error")
                });
            }
            Err(()) => {
                let mut builder = Response::builder()
                    .status(StatusCode::RANGE_NOT_SATISFIABLE)
                    .header(header::CONTENT_RANGE, format!("bytes */{total}"));
                for (k, v) in SECURITY_HEADERS {
                    builder = builder.header(*k, *v);
                }
                return builder.body(Cow::Borrowed(&[][..])).unwrap_or_else(|_| {
                    text_response(StatusCode::INTERNAL_SERVER_ERROR, "Response error")
                });
            }
            Ok(None) => {}
        }
    }

    let mut headers = vec![("Accept-Ranges", "bytes")];
    headers.extend_from_slice(extra_headers);
    build_response(StatusCode::OK, mime, data, &headers)
}

fn build_response(
    status: StatusCode,
    content_type: &str,
    body: Cow<'static, [u8]>,
    extra: &[(&str, &str)],
) -> Response<Cow<'static, [u8]>> {
    let mut builder = Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, content_type)
        .header(header::CONTENT_LENGTH, body.len().to_string());
    for (k, v) in SECURITY_HEADERS {
        builder = builder.header(*k, *v);
    }
    for (k, v) in extra {
        builder = builder.header(*k, *v);
    }
    builder
        .body(body)
        .unwrap_or_else(|_| text_response(StatusCode::INTERNAL_SERVER_ERROR, "Response error"))
}

fn text_response(status: StatusCode, message: &'static str) -> Response<Cow<'static, [u8]>> {
    build_response(
        status,
        "text/plain; charset=utf-8",
        Cow::Borrowed(message.as_bytes()),
        &[],
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn embedded_video_range_borrows_only_requested_slice() {
        let req = Request::builder()
            .header(header::RANGE, "bytes=1-3")
            .body(vec![])
            .unwrap();
        let res = serve_bytes_with_range(&req, "video/mp4", Cow::Borrowed(b"abcdef"), &[]);
        assert_eq!(res.status(), 206);
        assert_eq!(res.headers()[header::CONTENT_RANGE], "bytes 1-3/6");
        assert!(matches!(res.body(), Cow::Borrowed(_)));
        assert_eq!(res.body().as_ref(), b"bcd");
    }
}
