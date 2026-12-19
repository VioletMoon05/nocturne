use std::path::Path;

// Pin the public source bytes to the filenames emitted by Vite. Never read
// dist/ in a hybrid build: it may contain private or replacement costumes.
fn public_assets() {
    use sha2::{Digest, Sha256};
    use std::{env, fs};
    println!("cargo:rerun-if-changed=../../public-assets.txt");
    let manifest = fs::read_to_string("../../public-assets.txt").unwrap();
    let mut table = String::from("&[\n");
    for line in manifest.lines() {
        let fields: Vec<_> = line.split_whitespace().collect();
        let [name, path, digest] = fields[..] else {
            panic!("Invalid manifest row: {line}")
        };
        let file = Path::new("../../../").join(path);
        println!("cargo:rerun-if-changed={}", file.display());
        let bytes = fs::read(&file).unwrap_or_else(|_| panic!("Missing {path}. Run git lfs pull."));
        assert_eq!(
            Sha256::digest(bytes)
                .iter()
                .map(|b| format!("{b:02x}"))
                .collect::<String>(),
            digest,
            "{path} changed or is an LFS pointer. Run git lfs pull or refresh the asset manifest."
        );
        table.push_str(&format!(
            "({name:?}, include_bytes!({:?}) as &[u8]),\n",
            file.canonicalize().unwrap()
        ));
    }
    table.push(']');
    fs::write(
        Path::new(&env::var_os("OUT_DIR").unwrap()).join("assets.rs"),
        table,
    )
    .unwrap();
}

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    if cfg!(feature = "hybrid") {
        public_assets();
    }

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
