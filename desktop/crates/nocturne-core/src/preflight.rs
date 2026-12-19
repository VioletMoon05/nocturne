//! Native Rust implementation of `tools/check-assets.mjs`.
//!
//! Validates all 28 private build inputs listed in `tools/required-assets.json`
//! without requiring Node.js, including SHA-256 verification and format checks
//! (rejecting unhydrated Git LFS pointers, broken GLB headers, or empty MP3s).

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs;
use std::path::{Path, PathBuf};

const LFS_POINTER_PREFIX: &[u8] = b"version https://git-lfs.github.com/";

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct ManifestEntry {
    pub path: String,
    pub group: String,
    pub sha256: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct PreflightReport {
    pub root: String,
    pub manifest_count: usize,
    pub present_count: usize,
    pub missing: Vec<String>,
    pub invalid: Vec<String>,
    pub changed: Vec<String>,
    pub exact: bool,
    pub ok: bool,
}

impl PreflightReport {
    pub fn format_human(&self) -> String {
        let mut out = String::new();
        if self.ok {
            if !self.changed.is_empty() {
                out.push_str(
                    "Using alternate local inputs. Check their licences and test in game.\n",
                );
                for p in &self.changed {
                    out.push_str(&format!("  {p}\n"));
                }
            }
            out.push_str(&format!(
                "Nocturne • {} required inputs present ({} verified).",
                self.manifest_count, self.present_count
            ));
            return out;
        }
        out.push_str("Nocturne preflight stopped.\n");
        if !self.missing.is_empty() {
            out.push_str("Missing required local inputs\n");
            for item in &self.missing {
                out.push_str(&format!("  {item}\n"));
            }
        }
        if !self.invalid.is_empty() {
            out.push_str("Broken files or unhydrated pointers\n");
            for item in &self.invalid {
                out.push_str(&format!("  {item}\n"));
            }
        }
        if self.exact && !self.changed.is_empty() {
            out.push_str("Release inputs differ from the audited originals\n");
            for item in &self.changed {
                out.push_str(&format!("  {item}\n"));
            }
        }
        out.push_str("Read MISSING_ASSETS.md for restoration and replacement instructions.");
        out
    }
}

pub fn load_manifest(repo_root: &Path) -> Result<Vec<ManifestEntry>, String> {
    let manifest_path = repo_root.join("tools").join("required-assets.json");
    let raw = fs::read_to_string(&manifest_path)
        .map_err(|e| format!("Failed to read {}: {e}", manifest_path.display()))?;
    serde_json::from_str(&raw)
        .map_err(|e| format!("Invalid manifest {}: {e}", manifest_path.display()))
}

pub fn sha256_hex(bytes: &[u8]) -> String {
    let digest = Sha256::digest(bytes);
    let mut s = String::with_capacity(64);
    for b in digest {
        use std::fmt::Write;
        let _ = write!(&mut s, "{b:02x}");
    }
    s
}

pub fn validate_asset_bytes(rel_path: &str, bytes: &[u8]) -> bool {
    if bytes.is_empty() {
        return false;
    }
    let head = &bytes[..bytes.len().min(45)];
    if head.starts_with(LFS_POINTER_PREFIX) {
        return false;
    }
    if rel_path.ends_with(".glb") {
        if bytes.len() < 24 || &bytes[..4] != b"glTF" {
            return false;
        }
        let version = u32::from_le_bytes([bytes[4], bytes[5], bytes[6], bytes[7]]);
        let total = u32::from_le_bytes([bytes[8], bytes[9], bytes[10], bytes[11]]) as usize;
        return version == 2 && total == bytes.len();
    }
    if rel_path.ends_with(".mp3") {
        return bytes.len() >= 128
            && (&bytes[..3] == b"ID3" || (bytes[0] == 0xff && (bytes[1] & 0xe0) == 0xe0));
    }
    if rel_path.ends_with(".js") {
        let Ok(text) = std::str::from_utf8(bytes) else {
            return false;
        };
        return contains_export_keyword(text);
    }
    true
}

fn contains_export_keyword(text: &str) -> bool {
    let bytes = text.as_bytes();
    let needle = b"export";
    if bytes.len() < needle.len() {
        return false;
    }
    for i in 0..=bytes.len() - needle.len() {
        if &bytes[i..i + needle.len()] == needle {
            let left_ok = i == 0 || !is_word_byte(bytes[i - 1]);
            let right_idx = i + needle.len();
            let right_ok = right_idx == bytes.len() || !is_word_byte(bytes[right_idx]);
            if left_ok && right_ok {
                return true;
            }
        }
    }
    false
}

#[inline]
fn is_word_byte(b: u8) -> bool {
    b.is_ascii_alphanumeric() || b == b'_'
}

pub fn check_assets(repo_root: &Path, exact: bool) -> Result<PreflightReport, String> {
    let entries = load_manifest(repo_root)?;
    let mut missing = Vec::new();
    let mut invalid = Vec::new();
    let mut changed = Vec::new();
    let mut present_count = 0usize;

    for entry in &entries {
        let full = repo_root.join(&entry.path);
        if !full.is_file() {
            missing.push(format!("{} / {}", entry.group, entry.path));
            continue;
        }
        let bytes = match fs::read(&full) {
            Ok(b) => b,
            Err(_) => {
                invalid.push(entry.path.clone());
                continue;
            }
        };
        if !validate_asset_bytes(&entry.path, &bytes) {
            invalid.push(entry.path.clone());
            continue;
        }
        present_count += 1;
        if sha256_hex(&bytes) != entry.sha256 {
            changed.push(entry.path.clone());
        }
    }

    let ok = missing.is_empty() && invalid.is_empty() && (!exact || changed.is_empty());
    Ok(PreflightReport {
        root: repo_root.display().to_string(),
        manifest_count: entries.len(),
        present_count,
        missing,
        invalid,
        changed,
        exact,
        ok,
    })
}

/// Walk upward from the executable or current directory to find a Nocturne repo root.
pub fn locate_repo_root(start: &Path) -> Option<PathBuf> {
    let mut dir = Some(start);
    while let Some(current) = dir {
        if current.join("tools").join("required-assets.json").is_file() {
            return Some(current.to_path_buf());
        }
        dir = current.parent();
    }
    None
}
