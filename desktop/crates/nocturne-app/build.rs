use std::path::Path;

fn main() {
    println!("cargo:rerun-if-changed=build.rs");

    #[cfg(feature = "embed-dist")]
    {
        let manifest_dir = std::env::var("CARGO_MANIFEST_DIR").unwrap_or_default();
        let dist_index = Path::new(&manifest_dir).join("../../../dist/index.html");
        if !dist_index.is_file() {
            panic!(
                "Feature `embed-dist` requires a built `dist/index.html` at {}. \
                 Restore the 28 private inputs (see MISSING_ASSETS.md), then run `npm ci && npm run build` first.",
                dist_index.display()
            );
        }
        println!(
            "cargo:rerun-if-changed={}",
            dist_index.parent().unwrap().display()
        );
    }

    #[cfg(target_os = "windows")]
    {
        let mut res = winresource::WindowsResource::new();
        res.set("ProductName", "Nocturne")
            .set("FileDescription", "Nocturne Desktop (Rust + WebView2)")
            .set("CompanyName", "blendi")
            .set("OriginalFilename", "nocturne.exe")
            .set_manifest(
                r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
  <assemblyIdentity version="0.1.1.0" processorArchitecture="*" name="Nocturne.Desktop" type="win32"/>
  <application xmlns="urn:schemas-microsoft-com:asm.v3">
    <windowsSettings>
      <dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true/pm</dpiAware>
      <dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2</dpiAwareness>
      <longPathAware xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">true</longPathAware>
    </windowsSettings>
  </application>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application>
      <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/>
    </application>
  </compatibility>
</assembly>
"#,
            );
        let _ = res.compile();
    }

    let _ = Path::new(".");
}
