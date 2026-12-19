//! Persistent desktop configuration directory and window-state schema.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WindowState {
    pub width: u32,
    pub height: u32,
    pub x: Option<i32>,
    pub y: Option<i32>,
    pub maximized: bool,
    pub fullscreen: bool,
}

impl Default for WindowState {
    fn default() -> Self {
        Self {
            width: 1280,
            height: 720,
            x: None,
            y: None,
            maximized: false,
            fullscreen: false,
        }
    }
}

/// Return `%LOCALAPPDATA%\Nocturne` on Windows (or XDG/home fallback elsewhere).
pub fn app_data_dir() -> PathBuf {
    #[cfg(target_os = "windows")]
    if let Some(base) = std::env::var_os("LOCALAPPDATA") {
        return PathBuf::from(base).join("Nocturne");
    }
    if let Some(base) = std::env::var_os("XDG_DATA_HOME") {
        return PathBuf::from(base).join("nocturne");
    }
    if let Some(home) = std::env::var_os("HOME") {
        return PathBuf::from(home).join(".local/share/nocturne");
    }
    std::env::temp_dir().join("nocturne-desktop")
}

pub fn load_window_state() -> WindowState {
    let path = app_data_dir().join("window.json");
    let Ok(raw) = fs::read_to_string(path) else {
        return WindowState::default();
    };
    let mut state: WindowState = serde_json::from_str(&raw).unwrap_or_default();
    // Clamp unreasonable persisted sizes so the window never opens off-screen or invisible.
    state.width = state.width.clamp(640, 7680);
    state.height = state.height.clamp(400, 4320);
    state
}

pub fn save_window_state(state: &WindowState) {
    let dir = app_data_dir();
    if fs::create_dir_all(&dir).is_err() {
        return;
    }
    if let Ok(json) = serde_json::to_string_pretty(state) {
        let _ = fs::write(dir.join("window.json"), json);
    }
}
