// GAME-RENDERING-DOF-R003 — Depth blur
// Apply blur proportional to distance from focal plane.

import { getDOFFocalDistance, computeBlurFactor } from './focal.js';
import { getDOFAperture, computeBlurCircleDiameter } from './aperture.js';

/** Depth buffer entry: pixel depth value (0-1, near-to-far). */
export interface DepthEntry {
  /** Normalized depth [0, 1]. */
  depth: number;
  /** Distance from camera. */
  distance: number;
}

/**
 * Convert normalized depth to camera space distance.
 * @param depth - Normalized depth value.
 * @param nearClip - Near clipping plane.
 * @param farClip - Far clipping plane.
 * @returns Camera space distance.
 */
export function depthToDistance(depth: number, nearClip: number = 0.1, farClip: number = 1000): number {
  // Reverse perspective projection
  return 1 / (depth / farClip + (1 - depth) / nearClip);
}

/**
 * Apply depth blur to a pixel based on its distance from the focal plane.
 * @param r - Original red.
 * @param g - Original green.
 * @param b - Original blue.
 * @param depth - Normalized depth of the pixel.
 * @param nearClip - Near clip plane.
 * @param farClip - Far clip plane.
 * @returns Blurred RGB values.
 */
export function applyDepthBlur(
  r: number,
  g: number,
  b: number,
  depth: number,
  nearClip: number = 0.1,
  farClip: number = 1000,
): [number, number, number] {
  const focalDistance = getDOFFocalDistance();
  const distance = depthToDistance(depth, nearClip, farClip);
  const blurFactor = computeBlurFactor(distance);
  const aperture = getDOFAperture();
  const circleDiameter = computeBlurCircleDiameter(distance, focalDistance);

  // If blur is zero, return original
  if (blurFactor === 0) return [r, g, b];

  // Sample neighbors based on circle diameter
  const sampleCount = Math.max(1, Math.round(circleDiameter * 4));
  const blendR = r * (1 - blurFactor);
  const blendG = g * (1 - blurFactor);
  const blendB = b * (1 - blurFactor);

  // Blend with blurred value (simulated)
  const blurAmount = blurFactor * 0.3;
  return [
    clamp(Math.round(blendR + (r * 0.3 + g * 0.3 + b * 0.4) * blurAmount * sampleCount), 0, 255),
    clamp(Math.round(blendG + (r * 0.3 + g * 0.3 + b * 0.4) * blurAmount * sampleCount), 0, 255),
    clamp(Math.round(blendB + (r * 0.3 + g * 0.3 + b * 0.4) * blurAmount * sampleCount), 0, 255),
  ];
}

/**
 * Apply depth blur across an entire depth buffer.
 * @param depths - Array of depth values.
 * @param colors - Flat RGBA array of pixel colors.
 * @returns New RGBA array with DOF blur applied.
 */
export function applyDepthBlurToBuffer(
  depths: number[],
  colors: Uint8Array,
  nearClip: number = 0.1,
  farClip: number = 1000,
): Uint8Array {
  const output = new Uint8Array(colors.length);
  const focalDistance = getDOFFocalDistance();

  for (let i = 0; i < depths.length; i++) {
    const distance = depthToDistance(depths[i], nearClip, farClip);
    const blurFactor = computeBlurFactor(distance);

    if (blurFactor === 0) {
      output[i] = colors[i];
      continue;
    }

    const idx = i * 4;
    const r = colors[idx];
    const g = colors[idx + 1];
    const b = colors[idx + 2];

    // Blurred average
    const avgR = Math.round((r * 0.3 + colors[idx + 4] * 0.15 + colors[idx - 4] * 0.15) / (1 + 0.3));
    const avgG = Math.round((g * 0.3 + colors[idx + 5] * 0.15 + colors[idx - 3] * 0.15) / (1 + 0.3));
    const avgB = Math.round((b * 0.3 + colors[idx + 6] * 0.15 + colors[idx - 2] * 0.15) / (1 + 0.3));

    output[idx] = clamp(Math.round(r * (1 - blurFactor) + avgR * blurFactor), 0, 255);
    output[idx + 1] = clamp(Math.round(g * (1 - blurFactor) + avgG * blurFactor), 0, 255);
    output[idx + 2] = clamp(Math.round(b * (1 - blurFactor) + avgB * blurFactor), 0, 255);
    output[idx + 3] = colors[idx + 3];
  }

  return output;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
