// GAME-RENDERING-FX-R004 — Color grading effect
// Apply color grading to adjust overall color.

import { applyColorLUT } from '../color-grade/lut.js';
import { applyIntensityBlend } from '../color-grade/intensity.js';
import { applySceneColor } from '../color-grade/scene.js';

/**
 * Apply color grading to a single pixel.
 * @param r - Original red.
 * @param g - Original green.
 * @param b - Original blue.
 * @param sceneId - Current scene identifier.
 * @returns Graded RGB.
 */
export function applyColorGrading(
  r: number,
  g: number,
  b: number,
  sceneId: string = 'default',
): [number, number, number] {
  // Step 1: Apply scene color override
  let [sr, sg, sb] = applySceneColor(sceneId, r, g, b);

  // Step 2: Apply LUT
  [sr, sg, sb] = applyColorLUT(sr, sg, sb);

  // Step 3: Apply intensity blend
  return applyIntensityBlend([r, g, b], [sr, sg, sb]);
}

/**
 * Apply color grading to an entire buffer.
 * @param colors - RGBA buffer.
 * @param sceneId - Scene identifier.
 * @returns Graded RGBA buffer.
 */
export function applyColorGradingToBuffer(colors: Uint8Array, sceneId: string = 'default'): Uint8Array {
  const output = new Uint8Array(colors.length);
  for (let i = 0; i < colors.length; i += 4) {
    const [r, g, b] = applyColorGrading(colors[i], colors[i + 1], colors[i + 2], sceneId);
    output[i] = r;
    output[i + 1] = g;
    output[i + 2] = b;
    output[i + 3] = colors[i + 3];
  }
  return output;
}
