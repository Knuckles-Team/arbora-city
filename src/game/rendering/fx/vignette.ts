// GAME-RENDERING-FX-R005 — Vignette effect
// Apply a vignette darkening at screen edges.

/**
 * Apply vignette darkening to a pixel based on its normalized screen position.
 * @param r - Original red (0-255).
 * @param g - Original green (0-255).
 * @param b - Original blue (0-255).
 * @param x - Normalized X coordinate [0, 1].
 * @param y - Normalized Y coordinate [0, 1].
 * @param intensity - Vignette intensity [0, 1].
 * @returns Darkened RGB.
 */
export function applyVignette(
  r: number,
  g: number,
  b: number,
  x: number,
  y: number,
  intensity: number = 0.5,
): [number, number, number] {
  const cx = 0.5;
  const cy = 0.5;
  // Distance from center in normalized space
  const dx = x - cx;
  const dy = y - cy;
  const distance = Math.sqrt(dx * dx + dy * dy) * 2; // Normalized to [0, 1] from center

  // Vignette factor: 1 at center, 0 at edges
  const vignetteFactor = 1 - Math.pow(distance, 2) * intensity;
  const factor = clamp(vignetteFactor, 0, 1);

  return [
    clamp(Math.round(r * factor), 0, 255),
    clamp(Math.round(g * factor), 0, 255),
    clamp(Math.round(b * factor), 0, 255),
  ];
}

/**
 * Apply vignette to an entire buffer.
 * @param colors - RGBA buffer.
 * @param width - Buffer width.
 * @param height - Buffer height.
 * @param intensity - Vignette intensity.
 * @returns Darkened RGBA buffer.
 */
export function applyVignetteToBuffer(
  colors: Uint8Array,
  width: number,
  height: number,
  intensity: number = 0.5,
): Uint8Array {
  const output = new Uint8Array(colors.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const [r, g, b] = applyVignette(colors[idx], colors[idx + 1], colors[idx + 2], x / width, y / height, intensity);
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
