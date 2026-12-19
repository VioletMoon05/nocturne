//! Run with cargo test --test web_parity -- --ignored (requires Node.js).
use nocturne_core::{
    ncw1::unpack_wardrobe,
    pcm_bank::{build_startup_bank, startup_voice_ids},
};
use std::{path::Path, process::Command};

fn node(script: &str) -> Vec<u8> {
    let out = Command::new("node")
        .current_dir(Path::new(env!("CARGO_MANIFEST_DIR")).join("../../.."))
        .args(["--input-type=module", "-e", script])
        .output()
        .unwrap();
    assert!(
        out.status.success(),
        "{}",
        String::from_utf8_lossy(&out.stderr)
    );
    out.stdout
}

#[test]
#[ignore = "requires Node.js and Git LFS"]
fn decodes_production_encoder() {
    let packed = node(
        r#"
        import {packWardrobe} from './tools/wardrobe.mjs'
        import {readFileSync} from 'node:fs'
        process.stdout.write(packWardrobe(readFileSync('people/monarch.glb')))
    "#,
    );
    let original = include_bytes!("../../../../people/monarch.glb");
    assert!(unpack_wardrobe(&packed).unwrap().as_ref() == original);
}

#[test]
#[ignore = "requires Node.js"]
fn startup_bank_matches_worker() {
    let bytes = node(
        r#"
        import {writeFileSync} from 'node:fs'
        globalThis.self = {
          postMessage(msg) {
            if (!msg) return
            writeFileSync(1, msg.id + ' ' + msg.pcm.byteLength + '\n')
            writeFileSync(1, msg.pcm)
          },
          close() {}
        }
        await import('./render/bank.worker.js')
    "#,
    );
    let mut rest = bytes.as_slice();
    let bank = build_startup_bank();
    let mut errors = Vec::new();
    for id in startup_voice_ids() {
        let end = rest.iter().position(|&v| v == b'\n').unwrap();
        let native = &bank[&id];
        assert_eq!(
            std::str::from_utf8(&rest[..end]).unwrap(),
            format!("{id} {}", native.len())
        );
        rest = &rest[end + 1..];
        let (web, next) = rest.split_at(native.len());
        rest = next;
        let sample = |v: &[u8]| f32::from_le_bytes(v.try_into().unwrap());
        let peak = web
            .chunks_exact(4)
            .zip(native.chunks_exact(4))
            .map(|(a, b)| {
                let delta = (sample(a) - sample(b)).abs();
                assert!(delta.is_finite());
                delta
            })
            .fold(0.0, f32::max);
        if peak > 0.00001 {
            errors.push((id, peak));
        }
    }
    assert!(rest.is_empty());
    assert!(errors.is_empty(), "{errors:?}");
}

#[test]
#[ignore = "requires Node.js and npm ci"]
fn river_texture_matches_web() {
    let bytes = node(
        r#"
        import {windTile} from './render/riverWind.js'
        process.stdout.write(windTile().image.data)
    "#,
    );
    assert!(bytes == nocturne_core::wind::wind_tile());
}
