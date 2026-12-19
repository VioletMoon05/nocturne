//! Art Deco diagnostic view displayed inside the native window when `dist/`
//! has not been built yet (e.g. fresh clone missing the 28 private build inputs).

use nocturne_core::preflight::PreflightReport;

fn escape_html(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for ch in input.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(ch),
        }
    }
    out
}

pub fn render_missing_dist_html(
    report: Option<&PreflightReport>,
    searched_paths: &[String],
    pcm_count: usize,
) -> String {
    let (status_badge, status_copy, list_html) = match report {
        Some(r) if r.ok => (
            "ASSETS READY · BUILD REQUIRED".to_string(),
            format!(
                "All {}/{} required private build inputs passed Rust preflight verification, \
                 but no built <code>dist/</code> bundle was found.",
                r.present_count, r.manifest_count
            ),
            String::new(),
        ),
        Some(r) => {
            let mut items = String::new();
            for m in &r.missing {
                items.push_str(&format!("<li><span class=\"tag\">MISSING</span> {}</li>", escape_html(m)));
            }
            for b in &r.invalid {
                items.push_str(&format!("<li><span class=\"tag warn\">INVALID</span> {}</li>", escape_html(b)));
            }
            (
                format!("PREFLIGHT · {}/{} PRESENT", r.present_count, r.manifest_count),
                "Nocturne desktop shell is running natively (Rust + WebView2). \
                 To build and launch the full city, restore the private inputs listed in \
                 <code>MISSING_ASSETS.md</code>, keep them out of Git, and run the build command below."
                    .to_string(),
                format!("<ul class=\"assets\">{items}</ul>"),
            )
        }
        None => (
            "DIST NOT FOUND".to_string(),
            "Place Nocturne's built <code>dist/</code> directory next to <code>nocturne.exe</code>, \
             pass <code>--dist &lt;path&gt;</code>, or rebuild with <code>--features embed-dist</code>."
                .to_string(),
            String::new(),
        ),
    };

    let searched = searched_paths
        .iter()
        .map(|p| format!("<li><code>{}</code></li>", escape_html(p)))
        .collect::<Vec<_>>()
        .join("");

    format!(
        r##"<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nocturne · Desktop Preflight</title>
<style>
  :root {{
    color-scheme: dark;
    --bg: #060b16;
    --panel: rgba(11, 18, 34, 0.86);
    --brass: #f6d599;
    --brass-dim: rgba(246, 213, 153, 0.32);
    --ink: #ebe4d6;
    --muted: #9aa7bd;
    --warn: #e9a268;
  }}
  * {{ box-sizing: border-box; }}
  html, body {{
    margin: 0;
    min-height: 100%;
    background:
      radial-gradient(ellipse at 50% 0%, rgba(246, 213, 153, 0.08), transparent 55%),
      linear-gradient(180deg, #070d1a 0%, #050913 100%);
    color: var(--ink);
    font-family: "Segoe UI", system-ui, sans-serif;
  }}
  main {{
    max-width: 820px;
    margin: 0 auto;
    padding: 40px 28px 56px;
  }}
  header {{
    text-align: center;
    padding-bottom: 22px;
    border-bottom: 1px solid var(--brass-dim);
  }}
  h1 {{
    margin: 10px 0 6px;
    font-family: Georgia, "Times New Roman", serif;
    font-weight: 400;
    font-size: 42px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--brass);
  }}
  .badge {{
    display: inline-block;
    margin-top: 8px;
    padding: 5px 14px;
    border: 1px solid var(--brass-dim);
    color: var(--brass);
    font-size: 11px;
    letter-spacing: 0.16em;
  }}
  section {{
    margin-top: 22px;
    padding: 20px 22px;
    background: var(--panel);
    border: 1px solid var(--brass-dim);
  }}
  p {{ line-height: 1.55; color: var(--muted); margin: 0 0 12px; }}
  p strong, code {{ color: var(--ink); }}
  code {{
    font-family: Consolas, "Cascadia Mono", monospace;
    font-size: 12.5px;
    background: rgba(255, 255, 255, 0.06);
    padding: 2px 6px;
  }}
  pre {{
    margin: 10px 0 0;
    padding: 14px;
    overflow-x: auto;
    background: #04070f;
    border: 1px solid rgba(246, 213, 153, 0.2);
    color: var(--brass);
    font-family: Consolas, "Cascadia Mono", monospace;
    font-size: 12.5px;
    line-height: 1.6;
  }}
  .assets {{
    list-style: none;
    padding: 0;
    margin: 12px 0 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 6px 14px;
    font-family: Consolas, "Cascadia Mono", monospace;
    font-size: 12px;
    color: var(--ink);
  }}
  .assets li {{
    padding: 4px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }}
  .tag {{
    display: inline-block;
    min-width: 58px;
    text-align: center;
    font-size: 10px;
    margin-right: 6px;
    padding: 2px 5px;
    border: 1px solid rgba(233, 162, 104, 0.55);
    color: var(--warn);
  }}
  .meta {{
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    font-size: 12px;
    color: var(--muted);
    margin-top: 12px;
  }}
  .paths {{
    margin: 8px 0 0;
    padding-left: 18px;
    color: var(--muted);
    font-size: 12px;
    line-height: 1.7;
  }}
  footer {{
    margin-top: 24px;
    text-align: center;
    font-size: 12px;
    color: var(--muted);
  }}
</style>
</head>
<body>
  <main>
    <header>
      <svg width="36" height="40" viewBox="0 0 36 40" fill="none" stroke="#f6d599" stroke-width="1.26" aria-hidden="true">
        <path d="M18 1v34m-4-4V11l4-6 4 6v20M10 27V14l4 4m8 0 4-4v13M6 23v-6l4 4m16 0 4-4v6M1 21l17 17 17-17M3 18a15 15 0 0 1 9-13.75m12 0A15 15 0 0 1 33 18"/>
        <path d="M18 8l1 6-1 4-1-4Z" fill="#f6d599"/>
      </svg>
      <h1>Nocturne</h1>
      <div class="badge">{status_badge}</div>
    </header>

    <section>
      <p>{status_copy}</p>
      <div class="meta">
        <span>Runtime: <strong>Rust + tao/wry (WebView2)</strong></span>
        <span>NCW1 Codec: <strong>Native Ready</strong></span>
        <span>Supported PCM buffers: <strong>{pcm_count}</strong></span>
        <span>Shortcut: <strong>F11</strong> Fullscreen</span>
      </div>
      {list_html}
    </section>

    <section>
      <p><strong>Build the single standalone executable:</strong></p>
      <pre>.\desktop\build-exe.ps1 -Embed</pre>
      <p style="margin-top:12px;">Searched <code>dist/</code> locations:</p>
      <ul class="paths">{searched}</ul>
    </section>

    <footer>
      Keep all 28 private inputs, <code>dist/</code>, and compiled binaries out of Git.
    </footer>
  </main>
</body>
</html>"##
    )
}
