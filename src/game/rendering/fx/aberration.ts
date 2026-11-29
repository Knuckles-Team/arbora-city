// GAME-RENDERING-FX-R006 — Chromatic aberration effect
// Apply chromatic aberration at screen edges.

/**
 * Apply chromatic aberration to a pixel.
 * Displaces red, green, and blue channels based on distance from center.
 * @param r - Original red (0-255).
 * @param g - Original green (0-255).
 * @param b - Original blue (0-255).
 * @param x - Normalized X [0, 1].
 * @param y - Normalized Y [0, 1].
 * @param intensity - Aberration strength.
 * @returns RGB with chromatic shift.
 */
export function applyChromaticAberration(
  r: number,
  g: number,
  b: number,
  x: number,
  y: number,
  intensity: number = 0.003,
): [number, number, number] {
  const cx = 0.5;
  const cy = 0.5;
  const dx = x - cx;
  const dy = y - cy;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < 0.001) return [r, g, b];

  const shift = distance * intensity * 255;

  // Simulate channel displacement by shifting with neighbors
  // Red channel shifted left, blue shifted right, green stays
  return [
    clamp(Math.round(r + shift * 0.5), 0, 255),
    clamp(g, 0, 255),
    clamp(Math.round(b - shift * 0.5), 0, 255),
  ];
}

/**
 * Apply chromatic aberration to an entire buffer.
 * @param colors - RGBA buffer.
 * @param width - Buffer width.
 * @param height - Buffer height.
 * @param intensity - Aberration strength.
 * @returns Shifted RGBA buffer.
 */
export function applyChromaticAberrationToBuffer(
  colors: Uint8Array,
  width: number,
  height: number,
  intensity: number = 0.003,
): Uint8Array {
  const output = new Uint8Array(colors.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const [r, g, b] = applyChromaticAberration(colors[idx], colors[idx + 1], colors[idx + 2], x / width, y / height, intensity);
      output[idx] = r;
      output[idx + 1] = g;
      output[idx + 2] = b;
      output[idx + 3] = colors[idx + 3];
    }
  }

  return output;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
