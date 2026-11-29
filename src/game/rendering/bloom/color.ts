// GAME-RENDERING-BLOOM-R003 — Bloom color
// Set the bloom color tint for post-processing.

/** Bloom color represented as RGB values (0-255). */
export interface BloomColor {
  r: number;
  g: number;
  b: number;
}

const DEFAULT_COLOR: BloomColor = {
  r: 255,
  g: 255,
  b: 255,
};

/** Current bloom color configuration. */
const _color: BloomColor = { ...DEFAULT_COLOR };

/**
 * Set the bloom color tint.
 * @param r - Red channel (0-255).
 * @param g - Green channel (0-255).
 * @param b - Blue channel (0-255).
 */
export function setBloomColor(r: number, g: number, b: number): void {
  _color.r = clamp(r, 0, 255);
  _color.g = clamp(g, 0, 255);
  _color.b = clamp(b, 0, 255);
}

/** Set the bloom color from an RGB array [r, g, b]. */
export function setBloomColorFromArray(rgb: [number, number, number]): void {
  _color.r = clamp(rgb[0], 0, 255);
  _color.g = clamp(rgb[1], 0, 255);
  _color.b = clamp(rgb[2], 0, 255);
}

/** Set the bloom color from a normalized hex value. */
export function setBloomColorFromHex(hex: number): void {
  _color.r = ((hex >> 16) & 0xff);
  _color.g = ((hex >> 8) & 0xff);
  _color.b = (hex & 0xff);
}

/** Get the current bloom color. */
export function getBloomColor(): BloomColor {
  return { ..._color };
}

/**
 * Apply the bloom color to a pixel.
 * @param r - Original red value (0-255).
 * @param g - Original green value (0-255).
 * @param b - Original blue value (0-255).
 * @returns Tinted RGB values.
 */
export function applyBloomColor(r: number, g: number, b: number): [number, number, number] {
  return [
    clamp(Math.round(r * (_color.r / 255)), 0, 255),
    clamp(Math.round(g * (_color.g / 255)), 0, 255),
    clamp(Math.round(b * (_color.b / 255)), 0, 255),
  ];
}

/**
 * Get the bloom color as a normalized vector [0-1].
 */
export function getBloomColorNormalized(): [number, number, number] {
  return [_color.r / 255, _color.g / 255, _color.b / 255];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
