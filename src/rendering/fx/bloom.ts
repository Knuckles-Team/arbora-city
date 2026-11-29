// GAME-RENDERING-FX-R001 — Bloom effect
// Apply a bloom post-processing effect.

import { getBloomIntensity } from '../../bloom/intensity.js';
import { evaluateBloom } from '../../bloom/threshold.js';
import { applyBloomColor, getBloomColor } from '../../bloom/color.js';

/**
 * Apply the bloom effect to a pixel.
 * @param r - Original red channel (0-255).
 * @param g - Original green channel (0-255).
 * @param b - Original blue channel (0-255).
 * @returns Bloomed RGB.
 */
export function applyBloomEffect(r: number, g: number, b: number): [number, number, number] {
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  const bloomFactor = evaluateBloom(luminance / 255);
  const intensity = getBloomIntensity();

  if (bloomFactor === 0 || intensity === 0) return [r, g, b];

  const [tr, tg, tb] = applyBloomColor(r, g, b);
  const bleed = luminance * bloomFactor * intensity * 0.3;

  return [
    clamp(Math.min(r + Math.round(bleed), 255), 0, 255),
    clamp(Math.min(g + Math.round(bleed), 255), 0, 255),
    clamp(Math.min(b + Math.round(bleed), 255), 0, 255),
  ];
}

/**
 * Apply bloom to an entire pixel buffer.
 * @param buffer - RGBA pixel buffer.
 * @returns New buffer with bloom applied.
 */
export function applyBloomToBuffer(buffer: Uint8Array): Uint8Array {
  const output = new Uint8Array(buffer.length);
  for (let i = 0; i < buffer.length; i += 4) {
    const [r, g, b] = applyBloomEffect(buffer[i], buffer[i + 1], buffer[i + 2]);
    output[i] = r;
    output[i + 1] = g;
    output[i + 2] = b;
    output[i + 3] = buffer[i + 3];
  }
  return output;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
