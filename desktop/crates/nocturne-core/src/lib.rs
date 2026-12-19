//! Core non-GUI building blocks for the Nocturne native desktop `.exe`.
//!
//! Keeping this crate free of windowing dependencies lets every hot path
//! (NCW1 decoding, SHA-256 preflight verification, HTTP Range handling, and
//! deterministic PCM synthesis) be unit-tested and benchmarked directly.

pub mod config;
pub mod http_util;
pub mod ncw1;
pub mod pcm_bank;
pub mod preflight;
pub mod wind;
