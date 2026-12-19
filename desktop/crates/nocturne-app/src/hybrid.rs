//! Supply only matching public assets to the original online player.
//! WebView2 handles all scripts, the private cast and unknown URLs normally.
use crate::protocol::serve_bytes_with_range;
use nocturne_core::{config::app_data_dir, http_util::mime_type_for};
use std::{
    borrow::Cow,
    fmt::Write,
    sync::atomic::{AtomicUsize, Ordering::Relaxed},
};
use webview2_com::{
    take_pwstr, Microsoft::Web::WebView2::Win32::*, WebResourceRequestedEventHandler,
};
use windows::{
    core::{w, Interface, Result, BOOL, HSTRING, PWSTR},
    Win32::UI::Shell::SHCreateMemStream,
};
use wry::{WebView, WebViewExtWindows};

const ASSETS: &[(&str, &[u8])] = include!(concat!(env!("OUT_DIR"), "/assets.rs"));
static HITS: AtomicUsize = AtomicUsize::new(0);
static BYTES: AtomicUsize = AtomicUsize::new(0);
static REMOTE: AtomicUsize = AtomicUsize::new(0);
static INSTALLED: AtomicUsize = AtomicUsize::new(0);

fn lookup(uri: &str) -> Option<(&'static str, &'static [u8])> {
    let uri = uri.parse::<http::Uri>().ok()?;
    if uri.scheme_str() != Some("https") || uri.port().is_some() || uri.query().is_some() {
        return None;
    }
    let release = uri
        .authority()?
        .as_str()
        .strip_suffix("-production.patchusercontent.com")?;
    if release.len() != 32 || !release.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    // Patch's frame lives at /, while Vite files are served under a release UUID.
    let (version, file) = uri
        .path()
        .strip_prefix("/_patch/r/")?
        .split_once("/assets/")?;
    if version.len() != 36
        || !version.bytes().enumerate().all(|(i, c)| match i {
            8 | 13 | 18 | 23 => c == b'-',
            _ => c.is_ascii_hexdigit(),
        })
    {
        return None;
    }
    let index = ASSETS.binary_search_by(|(name, _)| name.cmp(&file)).ok()?;
    Some(ASSETS[index])
}

pub fn install(view: &WebView) -> Result<()> {
    let env = view.environment();
    // The controller and its callback stay on WebView2's UI thread. The
    // memory stream copies its slice and WebView2 owns the returned response.
    unsafe {
        let web = view.controller().CoreWebView2()?;
        let filter = w!("https://*-production.patchusercontent.com/_patch/r/*/assets/*");
        web.cast::<ICoreWebView2_22>()?
            .AddWebResourceRequestedFilterWithRequestSourceKinds(
                filter,
                COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL,
                COREWEBVIEW2_WEB_RESOURCE_REQUEST_SOURCE_KINDS_ALL,
            )?;
        let mut token = 0;
        web.add_WebResourceRequested(
            &WebResourceRequestedEventHandler::create(Box::new(move |_, args| {
                let Some(args) = args else { return Ok(()) };
                let request = args.Request()?;
                let mut uri = PWSTR::null();
                request.Uri(&mut uri)?;
                let uri = take_pwstr(uri);
                let Some((name, bytes)) = lookup(&uri) else {
                    REMOTE.fetch_add(1, Relaxed);
                    return Ok(());
                };
                let mut method = PWSTR::null();
                request.Method(&mut method)?;
                if take_pwstr(method) != "GET" {
                    return Ok(());
                }
                let headers = request.Headers()?;
                let mut has_range = BOOL::default();
                headers.Contains(w!("Range"), &mut has_range)?;
                let mut req = http::Request::default();
                if has_range.as_bool() {
                    let mut value = PWSTR::null();
                    headers.GetHeader(w!("Range"), &mut value)?;
                    let range = take_pwstr(value);
                    if range.contains(',') {
                        return Ok(());
                    }
                    let Ok(header) = range.parse() else {
                        return Ok(());
                    };
                    req.headers_mut().insert(http::header::RANGE, header);
                }
                let res =
                    serve_bytes_with_range(&req, mime_type_for(name), Cow::Borrowed(bytes), &[]);
                if !res.status().is_success() {
                    return Ok(());
                }
                let Some(stream) = SHCreateMemStream(Some(res.body().as_ref())) else {
                    return Ok(());
                };
                let mut fields = String::new();
                for (key, val) in res.headers() {
                    if let Ok(val) = val.to_str() {
                        let _ = write!(fields, "{key}: {val}\r\n");
                    }
                }
                let status = res.status();
                let response = env.CreateWebResourceResponse(
                    &stream,
                    status.as_u16() as i32,
                    &HSTRING::from(status.canonical_reason().unwrap_or("OK")),
                    &HSTRING::from(fields),
                )?;
                args.SetResponse(&response)?;
                HITS.fetch_add(1, Relaxed);
                BYTES.fetch_add(res.body().len(), Relaxed);
                Ok(())
            })),
            &mut token,
        )?;
        INSTALLED.store(1, Relaxed);
        Ok(())
    }
}

// Only emitted when the developer explicitly invokes --smoke-exit-ms.
pub fn write_stats() {
    let stats = serde_json::json!({"localRequests":HITS.load(Relaxed),"localBytes":BYTES.load(Relaxed),
        "installed":INSTALLED.load(Relaxed),"passthroughRequests":REMOTE.load(Relaxed),"packEntries":ASSETS.len()});
    let _ = std::fs::write(app_data_dir().join("hybrid-stats.json"), stats.to_string());
}

#[cfg(test)]
mod tests {
    use super::*;
    const ROOT: &str =
        "https://0123456789abcdef0123456789abcdef-production.patchusercontent.com/_patch/r/01234567-89ab-cdef-0123-456789abcdef/assets/";
    #[test]
    fn only_pinned_public_files() {
        assert!(ASSETS.windows(2).all(|p| p[0].0 < p[1].0));
        for (name, bytes) in ASSETS {
            assert!(!bytes.starts_with(b"NCW1"));
            assert!(!name.ends_with(".js"));
            assert!(lookup(&format!("{ROOT}{name}")).is_some());
        }
        for name in [
            "boulevard-original.bin",
            "main.js",
            "radiance-updated.webp",
            "../index.html",
        ] {
            assert!(lookup(&format!("{ROOT}{name}")).is_none());
        }
        let valid = format!("{ROOT}{}", ASSETS[0].0);
        assert!(lookup(&valid.replace("/r/01234567-", "/r/invalid-")).is_none());
        assert!(lookup(&valid.replace("https:", "http:")).is_none());
        assert!(lookup(&valid.replace(".com/", ".com.example.org/")).is_none());
        assert!(lookup(&format!("{valid}?v=2")).is_none());
    }
}
