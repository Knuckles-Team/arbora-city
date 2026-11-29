// GAME-RENDERING-VIGNETTE-R001 — Vignette intensity
// spec: GAME-RENDERING-VIGNETTE-R001

/** Vignette intensity configuration. */
export interface VignetteIntensityConfig {
  /** Darkening intensity (0 = none, 1 = maximum). */
  intensity: number;
  /** Minimum intensity. */
  minIntensity: number;
  /** Maximum intensity. */
  maxIntensity: number;
}

const DEFAULT_CONFIG: VignetteIntensityConfig = {
  intensity: 0.5,
  minIntensity: 0,
  maxIntensity: 1.0,
};

let _config: VignetteIntensityConfig = { ...DEFAULT_CONFIG };

/**
 * Set the vignette darkening intensity.
 * @param value - Intensity (0-1).
 */
export function setVignetteIntensity(value: number): void {
  _config.intensity = clamp(value, _config.minIntensity, _config.maxIntensity);
}

/**
 * Get the current vignette intensity.
 */
export function getVignetteIntensity(): number {
  return _config.intensity;
}

/**
 * Set the intensity range.
 * @param min - Minimum intensity.
 * @param max - Maximum intensity.
 */
export function setVignetteIntensityRange(min: number, max: number): void {
  _config.minIntensity = min;
  _config.maxIntensity = max;
  _config.intensity = clamp(_config.intensity, min, max);
}

/**
 * Get the full intensity config.
 */
export function getVignetteIntensityConfig(): VignetteIntensityConfig {
  return { ..._config };
}

/**
 * Apply vignette darkening to a single pixel.
 * @param r - Red channel (0-255).
 * @param g - Green channel (0-255).
 * @param b - Blue channel (0-255).
 * @param x - Pixel X coordinate.
 * @param y - Pixel Y coordinate.
 * @param width - Image width.
 * @param height - Image height.
 * @returns Darkened RGB.
 */
export function applyVignetteToPixel(
  r: number, g: number, b: number,
  x: number, y: number, width: number, height: number,
): [number, number, number] {
  const cx = width / 2;
  const cy = height / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy);
  const dx = (x - cx) / cx;
  const dy = (y - cy) / cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const factor = 1 - _config.intensity * dist * dist;

  return [
    clamp(r * factor, 0, 255),
    clamp(g * factor, 0, 255),
    clamp(b * factor, 0, 255),
  ];
}

/**
 * Apply vignette to an entire RGBA buffer.
 * @param buffer - RGBA buffer.
 * @param width - Image width.
 * @param height - Image height.
 * @returns Darkened buffer.
 */
export function applyVignetteToBuffer(
  buffer: Uint8Array,
  width: number,
  height: number,
): Uint8Array {
  const output = new Uint8Array(buffer.length);
  const cx = width / 2;
  const cy = height / 2;
  const maxDistSq = cx * cx + cy * cy;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;
      const distSq = dx * dx + dy * dy;
      const factor = 1 - _config.intensity * distSq;

      output[idx] = clamp(buffer[idx] * factor, 0, 255);
      output[idx + 1] = clamp(buffer[idx + 1] * factor, 0, 255);
      output[idx + 2] = clamp(buffer[idx + 2] * factor, 0, 255);
      output[idx + 3] = buffer[idx + 3];
    }
  }

  return output;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
