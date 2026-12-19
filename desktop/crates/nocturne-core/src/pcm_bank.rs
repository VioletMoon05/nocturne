//! Native multi-threaded deterministic PCM synthesizer matching `render/instruments.js`
//! and `render/bank.worker.js`.
//!
//! Pre-warming the 24 kHz voice bank and 48 kHz stereo room impulse response in
//! native Rust threads removes cold-start JS worker synthesis cost. Voices are
//! exposed over `/__nocturne/pcm/<id>` as raw little-endian `f32` samples so JS
//! can wrap them directly in `new Float32Array(buffer)` with zero decoding.

use std::collections::HashMap;
use std::f64::consts::PI;

pub const SAMPLE_RATE: usize = 24_000;
pub const ROOM_RATE: usize = 48_000;
const TAU: f64 = PI * 2.0;

const AMBIENT_VOICES: &[&str] = &[
    "wind",
    "traffic",
    "lift",
    "engine",
    "tram",
    "carriage",
    "passing",
    "brush",
    "kick",
    "ride",
    "step",
    "doors",
    "bump",
    "tick",
    "projector",
    "breeze",
    "burner",
    "rope",
];

const VIBES_PITCHES: &[i32] = &[60, 63, 66, 69, 72, 75, 78, 81, 84];
const PIANO_PITCHES: &[i32] = &[
    60, 64, 68, 72, 40, 44, 92, 36, 96, 32, 100, 28, 104, 24, 108, 20,
];

#[inline]
pub fn frequency(note: i32) -> f64 {
    440.0 * 2.0f64.powf((f64::from(note) - 69.0) / 12.0)
}

#[derive(Clone)]
struct Lcg {
    state: u64,
}

impl Lcg {
    fn new(seed: i64) -> Self {
        let m = 2_147_483_647i64;
        let normalized = seed.rem_euclid(m) as u64;
        Self { state: normalized }
    }

    #[inline]
    fn next(&mut self) -> f64 {
        self.state = (self.state * 48_271) % 2_147_483_647;
        (self.state as f64) / 1_073_741_823.5 - 1.0
    }
}

fn note_length(kind: &str) -> Option<f64> {
    match kind {
        "tenor" => Some(3.5),
        "piano" => Some(3.8),
        "bass" => Some(2.0),
        "bow" => Some(4.28),
        "vibes" => Some(2.9),
        "brush" => Some(0.78),
        "ride" => Some(1.4),
        "kick" => Some(0.36),
        "step" => Some(0.32),
        "bump" => Some(0.52),
        "doors" => Some(0.87),
        "tick" => Some(0.265),
        "ratchet" => Some(0.104),
        "rope" => Some(0.704),
        "whistle" => Some(2.78),
        _ => None,
    }
}

fn render_tenor(data: &mut [f32], f: f64, rate: f64, rng: &mut Lcg) {
    const N: usize = 2048;
    let mut warm = [0.0f64; N];
    let mut bright = [0.0f64; N];
    let lobe = |x: f64, center: f64, width: f64| -> f64 {
        (-((x - center) * (x - center)) / (width * width)).exp()
    };
    let max_h = (rate * 0.43 / f).min(32.0).ceil() as usize;
    for h in 1..max_h {
        let hf = h as f64;
        let hz = hf * f;
        let body = 0.71 + 0.86 * lobe(hz, 520.0, 240.0) + 0.48 * lobe(hz, 1120.0, 400.0);
        let bite = 1.29 * lobe(hz, 2010.0, 620.0) + 0.72 * lobe(hz, 3070.0, 790.0);
        let power = if h % 2 == 1 { 0.92 } else { 1.08 } / hf.powf(1.19);
        let phase = rng.next() * 0.71 - 0.68 * hf;
        for j in 0..N {
            let p = (TAU * hf * (j as f64) / (N as f64) + phase).sin() * power;
            warm[j] += p * body;
            bright[j] += p * bite;
        }
    }
    let (mut p, mut wind, mut jitter, mut slow, mut rasp) = (0.0, 0.0, 0.0, 0.0, 0.0);
    for (i, sample) in data.iter_mut().enumerate() {
        let t = (i as f64) / rate;
        let air = rng.next();
        wind += 0.017 * (air - wind);
        jitter += 0.0025 * (air - jitter);
        slow += 0.00037 * (air - slow);
        rasp += 0.42 * (air - rasp);
        let attack = (t * 21.0).min(1.0);
        let vib = (TAU * 5.06 * t + 0.34 * (t * 3.74).sin()).sin();
        let depth = ((t - 0.125) * 2.33).clamp(0.0, 1.0);
        p = (p
            + (N as f64) * f / rate * (1.0 + 0.0048 * depth * vib + 0.008 * jitter + 0.015 * slow))
            % (N as f64);
        let k = p as usize;
        let j = (k + 1) % N;
        let blend = p - (k as f64);
        let body = warm[k] * (1.0 - blend) + warm[j] * blend;
        let reed = bright[k] * (1.0 - blend) + bright[j] * blend;
        let lip = 0.64 + 0.37 * (-6.0 * t).exp() + 0.06 * vib;
        let note = (body + reed * lip) * (0.38 + 0.026 * depth * vib + 0.042 * wind);
        *sample = (attack * note + (0.012 + 0.065 * (-35.0 * t).exp()) * (rasp - wind)) as f32;
    }
}

fn render_bowed(data: &mut [f32], f: f64, rate: f64, rng: &mut Lcg) {
    const N: usize = 2048;
    let mut table = [0.0f64; N];
    let max_k = (rate * 0.42 / f).min(26.0).ceil() as usize;
    for k in 1..max_k {
        let kf = k as f64;
        let hz = kf * f;
        let phase = rng.next() * 0.47;
        let peak = (-((hz - 2510.0) * (hz - 2510.0)) / (860.0 * 860.0)).exp();
        let power = (0.274 + 0.189 * peak) / kf.powf(1.24);
        for (j, slot) in table.iter_mut().enumerate() {
            *slot += power * (TAU * kf * (j as f64) / (N as f64) + phase).sin();
        }
    }
    let (mut phase, mut hair) = (0.0, 0.0);
    for (i, sample) in data.iter_mut().enumerate() {
        let t = (i as f64) / rate;
        let depth = ((t - 0.225) * 1.81).clamp(0.0, 1.0);
        let wave = (t * 30.67 + f * 0.0017 + 0.34 * (t * 2.26).sin()).sin();
        hair += 0.26 * (rng.next() - hair);
        phase = (phase + (N as f64) * f / rate * (1.0 + 0.0042 * wave * depth + 0.0028 * hair))
            % (N as f64);
        let k = phase as usize;
        let blend = phase - (k as f64);
        let string = table[k] * (1.0 - blend) + table[(k + 1) % N] * blend;
        *sample =
            (string * (t * 16.0).min(1.0) + hair * (0.007 + 0.078 * (-32.0 * t).exp())) as f32;
    }
}

fn render_strings(data: &mut [f32], f: f64, rate: f64, bass: bool, rng: &mut Lcg) {
    let stiffness = if bass { 0.000023 } else { 0.00015 };
    let decay = if bass { 1.22 } else { 0.87 };
    let partials: &[f64] = if bass {
        &[
            1.0, 0.58, 0.36, 0.15, 0.13, 0.06, 0.031, 0.05, 0.021, 0.05, 0.031,
        ]
    } else {
        &[
            1.0, 0.65, 0.31, 0.23, 0.12, 0.075, 0.031, 0.043, 0.024, 0.021, 0.010, 0.013,
        ]
    };
    let mut acc = vec![0.0f64; data.len()];
    let voices = if bass { 1 } else { 2 };
    for voice in 0..voices {
        for (i, &partial) in partials.iter().enumerate() {
            let k = (i + 1) as f64;
            let hz = f * k * (1.0 + stiffness * k * k).sqrt() + (voice as f64) * 0.54;
            if hz > rate * 0.45 {
                break;
            }
            let amp = partial
                * if voice > 0 {
                    0.194
                } else if bass {
                    0.50
                } else {
                    0.317
                };
            let fall = (-decay * (0.8 + k * 0.29 + k * k * 0.012) / rate).exp();
            let w = TAU * hz / rate;
            let phase = rng.next() * if bass { 1.4 } else { 0.55 };
            let mut a = (phase - w).sin() * amp / fall;
            let mut b = phase.sin() * amp;
            let scale = 2.0 * w.cos() * fall;
            let zz = fall * fall;
            for slot in &mut acc {
                *slot += b;
                let next = b * scale - a * zz;
                a = b;
                b = next;
            }
        }
    }
    let mut wood = 0.0;
    for (j, sample) in data.iter_mut().enumerate() {
        let t = (j as f64) / rate;
        wood += (rng.next() - wood) * if bass { 0.105 } else { 0.23 };
        let thump = (if bass { 0.152 } else { 0.084 }) * (-t * 83.0).exp() * wood;
        let atk = (t * if bass { 117.0 } else { 196.0 }).min(1.0);
        *sample = (atk * acc[j] + thump) as f32;
    }
}

fn render_vibraphone(data: &mut [f32], f: f64, rate: f64) {
    let partials = [
        (1.0, 0.52, 1.92),
        (4.01, 0.083, 5.17),
        (9.69, 0.027, 14.1),
        (14.42, 0.012, 21.0),
    ];
    let mut acc = vec![0.0f64; data.len()];
    for (multiple, level, damping) in partials {
        if multiple * f > rate * 0.46 {
            continue;
        }
        let mut phase = 0.0f64;
        let mut strength = level;
        let step = TAU * multiple * f / rate;
        let fade = (-damping / rate).exp();
        for slot in &mut acc {
            *slot += strength * phase.sin();
            phase += step;
            strength *= fade;
        }
    }
    for (j, sample) in data.iter_mut().enumerate() {
        let env = ((j as f64) / (0.005 * rate)).min(1.0)
            * (0.89 + 0.11 * ((j as f64) * TAU * 4.7 / rate).cos());
        *sample = (acc[j] * env) as f32;
    }
}

fn render_noise(data: &mut [f32], kind: &str, rate: f64, rng: &mut Lcg) {
    let (mut lp, mut band, mut air, mut brown) = (0.0, 0.0, 0.0, 0.0);
    for (i, sample) in data.iter_mut().enumerate() {
        let t = (i as f64) / rate;
        let x = rng.next();
        air += 0.84 * (x - air);
        lp += 0.25 * (x - lp);
        band += 0.037 * (x - band);
        brown += 0.0031 * (x - brown);
        let y = match kind {
            "kick" => 0.71 * (TAU * (56.0 * t - 0.4 * (-54.0 * t).exp())).sin() * (-16.0 * t).exp(),
            "ride" => {
                (0.66 * (air - lp)
                    + 0.16 * (TAU * 3647.0 * t).sin()
                    + 0.108 * (TAU * 4781.0 * t).sin()
                    + 0.082 * (TAU * 2917.0 * t).sin())
                    * (-5.0 * t).exp()
            }
            "brush" => {
                (0.55 * (lp - band) + 0.52 * (air - lp))
                    * (0.52 * (-17.0 * t).exp() + 0.74 * (-95.0 * (t - 0.24).powi(2)).exp())
            }
            "step" => {
                (1.7 * band + 0.47 * lp) * (-26.0 * t).exp()
                    + (band + 0.31 * lp) * (-57.0 * (t - 0.088).abs()).exp()
            }
            "bump" => {
                (0.77 * (TAU * (71.0 * t - 0.54 * (-56.0 * t).exp())).sin() + 0.62 * lp)
                    * (-19.0 * t).exp()
                    + (0.44 * band
                        + 0.18 * (TAU * 248.0 * t).sin()
                        + 0.12 * (TAU * 391.0 * t).sin())
                        * (-35.0 * (t - 0.061).abs()).exp()
            }
            "doors" => {
                let hush = (t * 44.0).min(1.0) * (-5.3 * t).exp();
                let latch = (-44.0 * (t - 0.26).abs()).exp();
                (1.16 * (air - lp) + 0.36 * band) * hush
                    + (0.51 * (TAU * 169.0 * t).sin() + 0.18 * (TAU * 267.0 * t).sin() + 0.68 * lp)
                        * latch
            }
            "ratchet" => {
                let tooth =
                    (0.91 * lp + 0.44 * air + 0.26 * (TAU * 1146.0 * t).sin()) * (-338.0 * t).exp();
                let drag = 0.26 * (band - lp) * (-69.0 * t).exp();
                let body = (0.137 * (TAU * 496.0 * t).sin() + 0.053 * (TAU * 937.0 * t).sin())
                    * (-89.0 * t).exp();
                let extra = if t > 0.0072 {
                    (0.36 * lp + 0.165 * air) * (-304.0 * (t - 0.0072)).exp()
                } else {
                    0.0
                };
                tooth + drag + body + extra
            }
            "tick" => {
                let catch_t = t - 0.036;
                let click =
                    0.43 * air + 0.31 * (TAU * 1890.0 * t).sin() + 0.22 * (TAU * 2831.0 * t).sin();
                let mut v =
                    click * (-174.0 * t).exp() + 0.26 * (TAU * 342.0 * t).sin() * (-32.0 * t).exp();
                if catch_t > 0.0 {
                    v += 0.53 * click * (-213.0 * catch_t).exp();
                }
                v
            }
            "wind" => {
                (4.56 * brown + 0.29 * band + 0.019 * lp) * (0.84 + 0.11 * (TAU * t * 0.625).sin())
            }
            "breeze" => {
                let gust = 0.45 + 0.23 * (TAU * t * 0.375).sin() + 0.16 * (TAU * t * 0.875).sin();
                let wire = (TAU * 238.0 * t + 5.0 * (TAU * t * 0.5).sin() + 4.0 * band).sin();
                let sweep = (TAU * 415.0 * t + 1.7 * (TAU * t * 0.75).sin()).sin();
                (2.17 * brown + 0.813 * band + 0.089 * lp + 0.008 * air) * (0.55 + gust)
                    + (0.026 * wire + 0.008 * sweep) * gust * gust
            }
            "burner" => {
                let flutter = 0.91 + 0.042 * (TAU * 13.0 * t).sin() + 0.078 * (TAU * 7.5 * t).sin();
                let roar = 3.74 * brown + 1.42 * band + 0.35 * lp + 0.048 * air;
                (roar + 0.12 * (TAU * t * 48.0 + 5.0 * band).sin()) * flutter
            }
            "rope" => {
                let bend = (-38.0 * (t - 0.243).powi(2)).exp();
                let pitch =
                    TAU * (361.0 * t - 87.0 * t * t) + 0.22 * (TAU * t * 41.0).sin() + 0.31 * band;
                let strain = 0.123 * pitch.sin() + 0.056 * (pitch * 2.051).sin() + 0.2 * band;
                let plank =
                    0.274 * (TAU * 144.0 * t).sin() + 0.176 * (TAU * 253.0 * t).sin() + 1.26 * lp;
                strain * bend * (0.62 + 0.38 * (TAU * 33.0 * t).sin())
                    + plank * (-42.0 * (t - 0.102).abs()).exp()
                    + 0.67 * plank * (-54.0 * (t - 0.451).abs()).exp()
            }
            "traffic" => {
                (1.36 * band + 0.34 * lp + 0.057 * air) * (0.76 + 0.14 * (TAU * t * 0.375).sin())
            }
            "passing" => {
                let p = TAU * 54.0 * t + 0.059 * (TAU * 3.0 * t).sin();
                let motor = 0.29 * p.sin() + 0.18 * (2.0 * p).sin() + 0.074 * (3.0 * p).sin();
                let wet = 0.81 * band + 0.35 * lp + 0.14 * air;
                motor * (0.76 + 0.13 * (p / 3.0).sin())
                    + wet * (0.75 + 0.15 * (TAU * 7.0 * t).cos())
            }
            "lift" => {
                0.36 * band
                    + 0.35 * (TAU * 67.0 * t).sin()
                    + 0.14 * (TAU * 134.0 * t).sin()
                    + 0.09 * (TAU * 415.0 * t).sin()
            }
            "tram" => {
                let rail = (t * 1.625) % 1.0;
                let joint = (-rail * 28.0).exp() + 0.66 * (-(rail - 0.22).abs() * 37.0).exp();
                let motor = 0.21 * (TAU * 73.0 * t).sin() + 0.14 * (TAU * 146.0 * t).sin();
                motor
                    + (1.11 * band + 0.13 * lp) * (0.69 + joint)
                    + 0.34 * joint * (TAU * 111.0 * t).sin()
                    + 0.035
                        * (TAU * 803.0 * t + 0.07 * (TAU * 2.0 * t).sin()).sin()
                        * (TAU * 0.625 * t).cos()
            }
            "carriage" => {
                let wheel = (t * 1.625) % 1.0;
                let clack = (-27.0 * wheel).exp() + 0.69 * (-34.0 * (wheel - 0.22).abs()).exp();
                let vibration = (TAU * 96.0 * t).sin()
                    + 0.58 * (TAU * 193.0 * t).sin()
                    + 0.46 * (TAU * 267.0 * t).sin();
                let pane = (-16.0 * (wheel - 0.34).abs()).exp();
                0.19 * clack * vibration
                    + (0.89 * band + 0.14 * lp) * (0.73 + clack)
                    + 1.74 * brown
                    + 0.055 * pane * ((TAU * 537.0 * t).sin() + (TAU * 644.0 * t).sin())
            }
            "projector" => {
                let sprocket = (t * 24.0 + 0.013 * (t * TAU * 0.625).sin()) % 1.0;
                let pull =
                    (-13.0 * sprocket).exp() + 0.41 * (-31.0 * (sprocket - 0.43).abs()).exp();
                let motor = 0.066 * (TAU * 96.0 * t).sin() + 0.027 * (TAU * 144.0 * t).sin();
                let ring = (TAU * 611.0 * t).sin() + 0.71 * (TAU * 1583.0 * t).sin();
                motor + 0.16 * band + 0.044 * lp + pull * (1.27 * lp + 0.219 * air + 0.186 * ring)
            }
            "engine" => {
                let p = TAU * 36.0 * t + 0.03 * (TAU * 3.0 * t).sin();
                (0.38 * p.sin()
                    + 0.17 * (2.0 * p).sin()
                    + 0.12 * (3.0 * p).sin()
                    + 0.16 * (4.0 * p).sin()
                    + 0.53 * band)
                    * (0.81 + 0.19 * (0.5 * p).cos())
            }
            _ => 0.0,
        };
        *sample = y as f32;
    }
}

fn render_whistle(data: &mut [f32], rate: f64, rng: &mut Lcg) {
    let mut phase = [0.0, 0.77, 1.45, 3.99];
    let pipes = [292.68, 350.14, 438.92, 525.83];
    let weight = [0.241, 0.165, 0.114, 0.071];
    let echo = (0.137 * rate).round() as usize;
    let across = (0.241 * rate).round() as usize;
    let (mut pressure, mut jet, mut wind, mut gust, mut tail) = (0.0, 0.0, 0.0, 0.0, 0.0);
    let len = data.len();
    for i in 0..len {
        let t = (i as f64) / rate;
        let valve = if t < 0.065 {
            0.0
        } else if t < 0.319 {
            0.87
        } else if t < 0.535 {
            0.0
        } else if t < 1.539 {
            1.0
        } else {
            0.0
        };
        pressure += (valve - pressure) * if valve > pressure { 29.0 } else { 12.0 } / rate;
        let n = rng.next();
        jet += (n - jet) * 0.48;
        wind += (n - wind) * 0.108;
        gust += (wind - gust) * 0.0046;
        tail += (pressure - tail) * 6.0 / rate;
        let breath =
            (jet - wind) * (0.112 * pressure + 0.18 * tail + 0.25 * (valve - pressure).abs());
        let mut sound = 0.0;
        for k in 0..4 {
            let kf = k as f64;
            let wave = 0.0028 * ((17.4 + kf * 0.79) * t + 2.41 * kf).sin() + 0.013 * gust;
            let tuning = 1.0 - (1.0 - pressure) * (0.082 - 0.009 * kf) + wave + 0.0046 * wind;
            phase[k] += TAU * pipes[k] * tuning / rate;
            let a = phase[k];
            let bite = 0.14 + 0.19 * pressure;
            let pipe = a.sin() + bite * (2.0 * a + 0.246).sin() + 0.086 * (3.0 * a - 0.13).sin();
            sound += pipe * weight[k] * (1.0 + 0.026 * (t * 51.0 + kf).sin());
        }
        let wall = (if i > echo {
            0.247 * f64::from(data[i - echo])
        } else {
            0.0
        }) + (if i > across {
            0.133 * f64::from(data[i - across])
        } else {
            0.0
        });
        let fade = (((len - 1 - i) as f64) / (0.17 * rate)).min(1.0);
        data[i] = ((sound * pressure * pressure + breath + wall) * fade) as f32;
    }
}

pub fn render_note(kind: &str, key: i32, rate: usize) -> Vec<f32> {
    let rate_f = rate as f64;
    let known = note_length(kind);
    let end = (known.unwrap_or(8.0) * rate_f).ceil() as usize;
    let extension = if known.is_some() {
        0
    } else {
        (0.036 * rate_f).floor() as usize
    };
    let mut data = vec![0.0f32; end + extension];
    let first_char = kind.bytes().next().unwrap_or(0) as i64;
    let seed = 311
        + i64::from(key) * 23
        + if extension > 0 {
            first_char * 13 + (kind.len() as i64)
        } else {
            0
        };
    let mut rng = Lcg::new(seed);
    match kind {
        "tenor" => render_tenor(&mut data, frequency(key), rate_f, &mut rng),
        "whistle" => render_whistle(&mut data, rate_f, &mut rng),
        "bow" => render_bowed(&mut data, frequency(key), rate_f, &mut rng),
        "vibes" => render_vibraphone(&mut data, frequency(key), rate_f),
        "piano" | "bass" => {
            render_strings(&mut data, frequency(key), rate_f, kind == "bass", &mut rng)
        }
        _ => render_noise(&mut data, kind, rate_f, &mut rng),
    }
    for i in 0..extension {
        let fade = 0.5 - 0.5 * (PI * (i as f64) / (extension as f64)).cos();
        data[i] = (f64::from(data[i]) * fade + f64::from(data[end + i]) * (1.0 - fade)) as f32;
    }
    data.truncate(end);
    data
}

pub fn render_room(rate: usize) -> [Vec<f32>; 2] {
    let rate_f = rate as f64;
    let count = (rate_f * 1.68).round() as usize;
    let mut rng = Lcg::new(116);
    let mut out = [vec![0.0f32; count], vec![0.0f32; count]];
    for channel in &mut out {
        let mut damp = 0.0;
        for (i, sample) in channel.iter_mut().enumerate() {
            let t = (i as f64) / rate_f;
            damp += 0.49 * (rng.next() - damp);
            *sample = (damp * (t * 46.0).min(1.0) * (-4.38 * t).exp()) as f32;
        }
        for ms in [16.0, 32.0, 47.0, 64.0, 81.0, 106.0] {
            let idx = (rate_f * (ms + 0.67 * rng.next()) * 0.001).floor() as usize;
            if idx < count {
                channel[idx] += 0.71;
            }
        }
    }
    out
}

pub fn f32_to_le_bytes(samples: &[f32]) -> Vec<u8> {
    let mut bytes = Vec::with_capacity(samples.len() * 4);
    for &s in samples {
        bytes.extend_from_slice(&s.to_le_bytes());
    }
    bytes
}

/// Pre-synthesize the full startup bank matching `render/bank.worker.js` in parallel.
pub fn build_startup_bank() -> HashMap<String, Vec<u8>> {
    let mut jobs: Vec<(String, &'static str, i32)> = Vec::new();
    for &voice in AMBIENT_VOICES {
        jobs.push((format!("{voice}60"), voice, 60));
    }
    for &pitch in VIBES_PITCHES {
        jobs.push((format!("vibes{pitch}"), "vibes", pitch));
    }
    for &pitch in PIANO_PITCHES {
        jobs.push((format!("piano{pitch}"), "piano", pitch));
    }
    jobs.push(("whistle60".to_string(), "whistle", 60));

    let threads = std::thread::available_parallelism()
        .map(|n| n.get().min(8))
        .unwrap_or(2)
        .max(1);
    let chunk_size = jobs.len().div_ceil(threads);

    let mut bank = HashMap::with_capacity(jobs.len() + 2);
    std::thread::scope(|s| {
        let room_handle = s.spawn(|| {
            let [l, r] = render_room(ROOM_RATE);
            (f32_to_le_bytes(&l), f32_to_le_bytes(&r))
        });

        let mut handles = Vec::new();
        for chunk in jobs.chunks(chunk_size) {
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(chunk.len());
                for (id, kind, pitch) in chunk {
                    let pcm = render_note(kind, *pitch, SAMPLE_RATE);
                    local.push((id.clone(), f32_to_le_bytes(&pcm)));
                }
                local
            }));
        }

        let (room0, room1) = room_handle.join().expect("room synthesis panicked");
        bank.insert("room0".to_string(), room0);
        bank.insert("room1".to_string(), room1);
        for handle in handles {
            for (id, bytes) in handle.join().expect("voice synthesis panicked") {
                bank.insert(id, bytes);
            }
        }
    });
    bank
}

/// Exact list of IDs synthesized by `build_startup_bank()`.
pub fn startup_voice_ids() -> Vec<String> {
    let mut ids = vec!["room0".to_string(), "room1".to_string()];
    for &voice in AMBIENT_VOICES {
        ids.push(format!("{voice}60"));
    }
    for &pitch in VIBES_PITCHES {
        ids.push(format!("vibes{pitch}"));
    }
    for &pitch in PIANO_PITCHES {
        ids.push(format!("piano{pitch}"));
    }
    ids.push("whistle60".to_string());
    ids
}
