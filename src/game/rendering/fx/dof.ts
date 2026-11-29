// GAME-RENDERING-FX-R003 — Depth of field effect
// Apply depth of field based on focus distance.

import { computeBlurFactor } from '../depth-focus/focal.js';
import { depthToDistance, applyDepthBlur } from '../depth-focus/blur.js';

/**
 * Apply depth of field effect to a pixel.
 * @param r - Original red.
 * @param g - Original green.
 * @param b - Original blue.
 * @param depth - Normalized depth [0, 1].
 * @returns DOF-blurred RGB.
 */
export function applyDOFEffect(
  r: number,
  g: number,
  b: number,
  depth: number,
): [number, number, number] {
  return applyDepthBlur(r, g, b, depth, 0.1, 1000);
}

/**
 * Apply depth of field to an entire buffer with depth values.
 * @param colors - RGBA color buffer.
 * @param depths - Normalized depth buffer.
 * @returns DOF-blurred RGBA buffer.
 */
export function applyDOFToBuffer(colors: Uint8Array, depths: number[]): Uint8Array {
  const output = new Uint8Array(colors.length);

  for (let i = 0; i < depths.length; i++) {
    const idx = i * 4;
    const [r, g, b] = applyDOFEffect(colors[idx], colors[idx + 1], colors[idx + 2], depths[i]);
    output[idx] = r;
    output[idx + 1] = g;
    output[idx + 2] = b;
    output[idx + 3] = colors[idx + 3];
  }

  return output;
}
