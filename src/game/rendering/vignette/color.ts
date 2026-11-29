// GAME-RENDERING-VIGNETTE-R002 — Vignette color
// spec: GAME-RENDERING-VIGNETTE-R002

/** Vignette color configuration. */
export interface VignetteColorConfig {
  /** R component (0-255). */
  r: number;
  /** G component (0-255). */
  g: number;
  /** B component (0-255). */
  b: number;
  /** Whether color tinting is applied. */
  tintEnabled: boolean;
}

const DEFAULT_COLOR: VignetteColorConfig = {
  r: 0, g: 0, b: 0, // Black vignette
  tintEnabled: false,
};

const _color: VignetteColorConfig = { ...DEFAULT_COLOR };

/**
 * Set the vignette color tint.
 * @param r - Red (0-255).
 * @param g - Green (0-255).
 * @param b - Blue (0-255).
 * @param enabled - Whether to apply color tint.
 */
export function setVignetteColor(r: number, g: number, b: number, enabled: boolean = true): void {
  _color.r = clamp(r, 0, 255);
  _color.g = clamp(g, 0, 255);
  _color.b = clamp(b, 0, 255);
  _color.tintEnabled = enabled;
}

/**
 * Get the current vignette color.
 */
export function getVignetteColor(): { r: number; g: number; b: number } {
  return { ..._color };
}

/**
 * Apply vignette color tint to a pixel.
 * @param r - Original red.
 * @param g - Original green.
 * @param b - Original blue.
 * @returns Tinted RGB.
 */
export function applyVignetteColor(
  r: number, g: number, b: number,
): [number, number, number] {
  if (!_color.tintEnabled) return [r, g, b];

  const weight = _color.r + _color.g + _color.b;
  if (weight === 0) return [r, g, b];

  const tintWeight = 0.3;
  return [
    clamp(r * (1 - tintWeight) + _color.r * tintWeight, 0, 255),
    clamp(g * (1 - tintWeight) + _color.g * tintWeight, 0, 255),
    clamp(b * (1 - tintWeight) + _color.b * tintWeight, 0, 255),
  ];
}

/**
 * Apply vignette color tint to an entire buffer.
 * @param buffer - RGBA buffer.
 * @param width - Width.
 * @param height - Height.
 * @returns Tinted buffer.
 */
export function applyVignetteColorToBuffer(
  buffer: Uint8Array,
  width: number,
  height: number,
): Uint8Array {
  if (!_color.tintEnabled) return buffer;

  const output = new Uint8Array(buffer.length);
  output.set(buffer);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const [r, g, b] = applyVignetteColor(
        output[idx], output[idx + 1], output[idx + 2],
      );
      output[idx] = r;
      output[idx + 1] = g;
      output[idx + 2] = b;
    }
  }

  return output;
}

/**
 * Set a preset vignette color.
 * @param preset - Color preset name.
 */
export function setVignetteColorPreset(preset: 'black' | 'brown' | 'warm' | 'cool'): void {
  switch (preset) {
    case 'black':
      setVignetteColor(0, 0, 0);
      break;
    case 'brown':
      setVignetteColor(80, 50, 30);
      break;
    case 'warm':
      setVignetteColor(200, 120, 60);
      break;
    case 'cool':
      setVignetteColor(60, 80, 200);
      break;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
