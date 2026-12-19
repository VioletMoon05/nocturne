#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! Pure Rust desktop executable for Nocturne using `tao` + `wry` (WebView2).
//!
//! Features:
//! - Offline `nocturne://` (`https://nocturne.localhost/`) custom protocol with Patch-like headers
//! - Transparent native Rust `NCW1` wardrobe decompression + parallel pre-warming
//! - Multi-threaded native Rust PCM 24 kHz / 48 kHz voice synthesis endpoint
//! - High-performance WebView2 GPU flags (disableable via `--no-gpu-flags`)
//! - Borderless fullscreen toggle (`F11` / `Alt+Enter`) & persisted window geometry
//! - Built-in Rust SHA-256 asset preflight (`--check-assets`, `--exact`, `--preflight-json`)

mod fallback;
#[cfg(feature = "hybrid")]
mod hybrid;
mod protocol;

use nocturne_core::config::{app_data_dir, load_window_state, save_window_state, WindowState};
use nocturne_core::preflight::{check_assets, locate_repo_root};
use protocol::{DistSource, ProtocolState};
use std::path::PathBuf;
use std::process::ExitCode;
use tao::dpi::{LogicalPosition, LogicalSize};
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoop};
use tao::window::{Fullscreen, WindowBuilder};
use wry::{Theme, WebContext, WebViewBuilder, WebViewBuilderExtWindows};

const PATCH_URL: &str = "https://patch.gg/play/blendi/nocturne";
const CUSTOM_SCHEME: &str = "nocturne";
const APP_URL: &str = "https://nocturne.localhost/";

/// Safe WebView2 Chromium arguments focused on GPU performance and smooth frame pacing.
const GPU_BROWSER_ARGS: &str = "\
    --enable-webgl \
    --enable-gpu-rasterization \
    --enable-accelerated-2d-canvas \
    --enable-zero-copy \
    --force_high_performance_gpu \
    --disable-background-timer-throttling";

struct Args {
    offline: bool,
    dist: Option<PathBuf>,
    dev_url: Option<String>,
    check_assets: bool,
    exact: bool,
    preflight_json: bool,
    fullscreen: bool,
    no_gpu_flags: bool,
    smoke_exit_ms: Option<u64>,
}

fn parse_args() -> Args {
    let mut args = Args {
        offline: false,
        dist: None,
        dev_url: None,
        check_assets: false,
        exact: false,
        preflight_json: false,
        fullscreen: false,
        no_gpu_flags: false,
        smoke_exit_ms: None,
    };
    let mut it = std::env::args().skip(1);
    while let Some(arg) = it.next() {
        match arg.as_str() {
            "--offline" => args.offline = true,
            "--dist" => args.dist = it.next().map(PathBuf::from),
            "--dev-url" => args.dev_url = it.next(),
            "--check-assets" => args.check_assets = true,
            "--exact" => args.exact = true,
            "--preflight-json" => {
                args.check_assets = true;
                args.preflight_json = true;
            }
            "--fullscreen" => args.fullscreen = true,
            "--no-gpu-flags" => args.no_gpu_flags = true,
            "--smoke-exit-ms" => {
                args.smoke_exit_ms = it.next().and_then(|v| v.parse::<u64>().ok());
            }
            _ => {}
        }
    }
    args
}

fn find_repo_root() -> Option<PathBuf> {
    if let Ok(cwd) = std::env::current_dir() {
        if let Some(root) = locate_repo_root(&cwd) {
            return Some(root);
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            if let Some(root) = locate_repo_root(dir) {
                return Some(root);
            }
        }
    }
    None
}

fn resolve_dist_source(explicit: Option<&PathBuf>, repo_root: Option<&PathBuf>) -> DistSource {
    let mut searched = Vec::new();

    if let Some(path) = explicit {
        searched.push(path.display().to_string());
        if path.join("index.html").is_file() {
            return DistSource::Filesystem(path.clone());
        }
    }

    #[cfg(feature = "embed-dist")]
    if explicit.is_none() {
        return DistSource::Embedded;
    }

    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let next_to_exe = dir.join("dist");
            searched.push(next_to_exe.display().to_string());
            if next_to_exe.join("index.html").is_file() {
                return DistSource::Filesystem(next_to_exe);
            }
        }
    }

    if let Some(root) = repo_root {
        let repo_dist = root.join("dist");
        searched.push(repo_dist.display().to_string());
        if repo_dist.join("index.html").is_file() {
            return DistSource::Filesystem(repo_dist);
        }
    }

    DistSource::Fallback { searched }
}

fn init_script(version: &str, mode: &str) -> String {
    format!(
        r#"(() => {{
  let wind;
  if ('{mode}' !== 'fallback') {{
    fetch('/__nocturne/wind').then(r => r.ok ? r.arrayBuffer() : null).then(buf => {{
      if (buf?.byteLength === 256*256*4) wind = new Uint8Array(buf);
    }}).catch(() => {{}}); // The web generator is always available.
  }}
  Object.defineProperty(globalThis, '__NOCTURNE_DESKTOP__', {{
    value: Object.freeze({{
      runtime: 'rust-wry',
      get windTile() {{ return wind; }},
      version: '{version}',
      distMode: '{mode}',
      pcmUrl: '/__nocturne/pcm/',
      pcmIdsUrl: '/__nocturne/pcm-ids',
      statusUrl: '/__nocturne/status'
    }}),
    configurable: false,
    enumerable: false,
    writable: false
  }});
  window.addEventListener('keydown', (e) => {{
    if (e.code === 'F11' || (e.altKey && e.code === 'Enter')) {{
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      window.ipc?.postMessage('toggle-fullscreen');
    }}
  }}, true);
}})();"#
    )
}

fn allowed_navigation(url: &str, target: &str) -> bool {
    if target == PATCH_URL {
        return url
            .split(['?', '#'])
            .next()
            .unwrap_or("")
            .trim_end_matches('/')
            == PATCH_URL;
    }
    let Ok(uri) = url.parse::<http::Uri>() else {
        return false;
    };
    let Ok(base) = target.parse::<http::Uri>() else {
        return false;
    };
    uri.scheme() == base.scheme() && uri.authority() == base.authority()
}

fn local_dev_url(url: &str) -> bool {
    let Ok(uri) = url.parse::<http::Uri>() else {
        return false;
    };
    uri.scheme_str() == Some("http")
        && matches!(uri.host(), Some("127.0.0.1" | "localhost" | "[::1]"))
}

fn main() -> ExitCode {
    let args = parse_args();
    let repo_root = find_repo_root();
    let source = resolve_dist_source(args.dist.as_ref(), repo_root.as_ref());
    let missing = matches!(source, DistSource::Fallback { .. });
    // A previous local build must not silently replace the published cast.
    let online = !cfg!(feature = "embed-dist")
        && !args.offline
        && args.dist.is_none()
        && args.dev_url.is_none();
    let preflight = repo_root
        .as_ref()
        .filter(|_| args.check_assets || (missing && !online))
        .and_then(|root| check_assets(root, args.exact).ok());

    if args.check_assets {
        #[cfg(all(target_os = "windows", not(debug_assertions)))]
        unsafe {
            #[link(name = "kernel32")]
            extern "system" {
                fn AttachConsole(dw_process_id: u32) -> i32;
            }
            const ATTACH_PARENT_PROCESS: u32 = 0xFFFF_FFFF;
            let _ = AttachConsole(ATTACH_PARENT_PROCESS);
        }

        let Some(report) = preflight else {
            eprintln!("Could not locate tools/required-assets.json from the current directory.");
            return ExitCode::FAILURE;
        };
        if args.preflight_json {
            println!(
                "{}",
                serde_json::to_string_pretty(&report).unwrap_or_else(|_| "{}".to_string())
            );
        } else {
            println!("{}", report.format_human());
        }
        return if report.ok {
            ExitCode::SUCCESS
        } else {
            ExitCode::FAILURE
        };
    }

    let target_url = match args.dev_url.as_deref() {
        Some(url) if local_dev_url(url) => url,
        Some(_) => return ExitCode::FAILURE,
        None if online => PATCH_URL,
        None => APP_URL,
    };

    let mut win_state = load_window_state();
    if args.fullscreen {
        win_state.fullscreen = true;
    }

    let event_loop = EventLoop::new();
    let mut builder = WindowBuilder::new()
        .with_title("Nocturne")
        .with_inner_size(LogicalSize::new(win_state.width, win_state.height))
        .with_min_inner_size(LogicalSize::new(640, 400))
        .with_maximized(win_state.maximized)
        .with_theme(Some(tao::window::Theme::Dark));

    if let (Some(x), Some(y)) = (win_state.x, win_state.y) {
        builder = builder.with_position(LogicalPosition::new(x, y));
    }
    if win_state.fullscreen {
        builder = builder.with_fullscreen(Some(Fullscreen::Borderless(None)));
    }

    let window = builder.build(&event_loop).expect("failed to create window");
    let data_dir = app_data_dir().join(if online { "PatchWebView2" } else { "WebView2" });
    let mut web_context = WebContext::new(Some(data_dir));

    let proxy = event_loop.create_proxy();

    let mut webview_builder = WebViewBuilder::new_with_web_context(&mut web_context)
        .with_https_scheme(true)
        .with_background_color((6, 11, 22, 255))
        .with_theme(Theme::Dark)
        .with_devtools(cfg!(debug_assertions))
        .with_hotkeys_zoom(false)
        .with_navigation_handler({
            let target = target_url.to_owned();
            move |url| allowed_navigation(&url, &target)
        })
        .with_new_window_req_handler(|_url, _features| wry::NewWindowResponse::Deny);

    // Never register the local asset protocol or audio bridge for Patch.
    if target_url == APP_URL {
        let script = init_script(env!("CARGO_PKG_VERSION"), source.mode_label());
        let state = ProtocolState::new(source, preflight);
        let pool = protocol::request_pool(state);
        webview_builder = webview_builder
            .with_initialization_script(script)
            .with_asynchronous_custom_protocol(
                CUSTOM_SCHEME.into(),
                move |_id, request, responder| {
                    pool(request, responder);
                },
            );
    } else if online {
        webview_builder = webview_builder.with_initialization_script(include_str!("player.js"));
    } else {
        webview_builder = webview_builder.with_initialization_script(
            r#"
            addEventListener('keydown', e => {
                if (e.code === 'F11' || (e.altKey && e.code === 'Enter')) {
                    e.preventDefault();
                    if (!e.repeat) window.ipc.postMessage('toggle-fullscreen');
                }
            }, true);
        "#,
        );
    }
    webview_builder = webview_builder.with_ipc_handler(move |request| {
        if request.body() == "toggle-fullscreen" {
            let _ = proxy.send_event(());
        }
    });

    if !args.no_gpu_flags {
        webview_builder = webview_builder.with_additional_browser_args(GPU_BROWSER_ARGS);
    }

    let _webview = webview_builder
        .build(&window)
        .expect("failed to initialize WebView2");

    #[cfg(feature = "hybrid")]
    if online {
        if let Err(err) = hybrid::install(&_webview) {
            eprintln!("Local assets unavailable, using Patch: {err}");
        }
    }
    _webview.load_url(target_url).expect("failed to navigate");

    let start_time = std::time::Instant::now();
    let smoke_limit = args.smoke_exit_ms.map(std::time::Duration::from_millis);

    event_loop.run(move |event, _, control_flow| {
        if let Some(limit) = smoke_limit {
            let remaining = limit.saturating_sub(start_time.elapsed());
            if remaining.is_zero() {
                #[cfg(feature = "hybrid")]
                if online {
                    hybrid::write_stats();
                }
                *control_flow = ControlFlow::Exit;
                return;
            }
            *control_flow = ControlFlow::WaitUntil(std::time::Instant::now() + remaining);
        } else {
            *control_flow = ControlFlow::Wait;
        }

        match event {
            Event::UserEvent(()) => {
                let is_full = window.fullscreen().is_some();
                if is_full {
                    window.set_fullscreen(None);
                    win_state.fullscreen = false;
                } else {
                    window.set_fullscreen(Some(Fullscreen::Borderless(None)));
                    win_state.fullscreen = true;
                }
            }
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => {
                let scale = window.scale_factor();
                let is_full = window.fullscreen().is_some();
                let is_max = window.is_maximized();
                let mut next = WindowState {
                    fullscreen: is_full,
                    maximized: is_max,
                    ..win_state.clone()
                };
                if !is_full && !is_max {
                    let size = window.inner_size().to_logical::<u32>(scale);
                    next.width = size.width;
                    next.height = size.height;
                    if let Ok(pos) = window.outer_position() {
                        let logical = pos.to_logical::<i32>(scale);
                        next.x = Some(logical.x);
                        next.y = Some(logical.y);
                    }
                }
                save_window_state(&next);
                *control_flow = ControlFlow::Exit;
            }
            _ => {}
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn navigation_stays_in_selected_mode() {
        assert!(allowed_navigation(PATCH_URL, PATCH_URL));
        assert!(!allowed_navigation(APP_URL, PATCH_URL));
        assert!(!allowed_navigation(PATCH_URL, APP_URL));
        assert!(allowed_navigation(
            "https://nocturne.localhost/index.html",
            APP_URL
        ));
        assert!(local_dev_url("http://127.0.0.1:8475/"));
        assert!(!local_dev_url("http://localhost.example.com/"));
        assert!(!allowed_navigation(
            "http://localhost:84750/",
            "http://localhost:8475/"
        ));
    }
}
