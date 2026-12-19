//! The two periodic river slope fields from render/riverWind.js.
//! Round each accumulation to Float32 just like the web texture.
pub fn wind_tile() -> Vec<u8> {
    let mut seed = 739_u32;
    let mut next = || {
        seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
        f64::from(seed) / 4294967296.0
    };
    let cosine: [f32; 256] =
        std::array::from_fn(|i| (i as f64 * std::f64::consts::PI / 128.0).cos() as f32);
    let mut sums = vec![[0f32; 4]; 65536];
    for (side, direction) in [(0, 1.209), (2, -0.42)] {
        for _ in 0..18 {
            let angle = direction + (next() + next() - 1.0) * 0.926;
            let freq = 12.0 + 10.0 * next();
            let (x, z) = ((freq * angle.cos()).round(), (freq * angle.sin()).round());
            let power = (0.034 + 0.026 * next()) / x.hypot(z);
            let (dx, dz) = (power * x, power * z);
            let phase = (next() * 256.0) as i32;
            for (i, pixel) in sums.iter_mut().enumerate() {
                let index = phase + x as i32 * (i as i32 & 255) + z as i32 * (i as i32 >> 8);
                let slope = f64::from(cosine[(index & 255) as usize]);
                pixel[side] = (f64::from(pixel[side]) + dx * slope) as f32;
                pixel[side + 1] = (f64::from(pixel[side + 1]) + dz * slope) as f32;
            }
        }
    }
    sums.into_iter()
        .flatten()
        .map(|v| (128.0 + 255.0 * f64::from(v)) as u8)
        .collect()
}
