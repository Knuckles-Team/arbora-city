mod noise;

/// The ABI is shared by the native crate and the browser build.
#[unsafe(no_mangle)]
pub extern "C" fn terrain_version() -> u32 {
    1
}

/// Return signed metres above the ocean datum for a unit body direction.
#[unsafe(no_mangle)]
pub extern "C" fn elevation_m(seed: u32, x: f32, y: f32, z: f32) -> f32 {
    let seed = seed as i32;
    let point = [x, y, z];
    let layer = |offset: i32, frequency: f32| {
        noise::value(
            seed.wrapping_add(offset),
            point.map(|axis| axis * frequency),
        )
    };

    let land = layer(0, 2.1) + layer(14, 5.6) * 0.32 + layer(29, 15.0) * 0.11 - 0.10;
    let ridge = (1.0 - layer(57, 23.0).abs()).powi(4);
    let mountains = land.max(0.0) * ridge * 1_950.0;
    let hills = layer(91, 85.0) * 60.0 + layer(103, 550.0) * 7.0;
    land * 2_500.0 + mountains + hills
}

#[cfg(test)]
mod tests {
    use super::*;

    fn samples(seed: u32) -> Vec<u32> {
        let mut result = Vec::new();
        for y in -15..=15 {
            for x in -15..=15 {
                let length = f32::sqrt((x * x + y * y + 225) as f32);
                let height = elevation_m(seed, x as f32 / length, y as f32 / length, 15.0 / length);
                assert!(height.is_finite());
                result.push(height.to_bits());
            }
        }
        result
    }

    #[test]
    fn seed_controls_the_starting_geography() {
        let first = samples(42);
        assert_eq!(first, samples(42));
        assert_ne!(first, samples(43));
        assert!(first.iter().any(|&height| f32::from_bits(height) > 0.0));
        assert!(first.iter().any(|&height| f32::from_bits(height) < 0.0));
    }

    #[test]
    fn adjacent_faces_and_parent_lod_share_elevation() {
        for offset in -32..=32 {
            let length = f32::sqrt((2 * 32 * 32 + offset * offset) as f32);
            let direction = [32.0 / length, offset as f32 / length, 32.0 / length];
            let other_length = f32::sqrt((2 * 64 * 64 + 4 * offset * offset) as f32);
            let neighbor = [
                64.0 / other_length,
                (2 * offset) as f32 / other_length,
                64.0 / other_length,
            ];
            assert_eq!(
                elevation_m(42, direction[0], direction[1], direction[2]).to_bits(),
                elevation_m(42, neighbor[0], neighbor[1], neighbor[2]).to_bits()
            );
        }
    }
}
