// GAME-RENDERING-BLOOM-R004 — Bloom area calculation
// Calculate the bloom area for each bright surface.

import { evaluateBloom } from './threshold.js';
import { getBloomIntensity } from './intensity.js';

/** A bloom region in the render space. */
export interface BloomRegion {
  /** X coordinate of the region center. */
  x: number;
  /** Y coordinate of the region center. */
  y: number;
  /** Bloom intensity in this region (0-1). */
  intensity: number;
  /** Radius of the bloom spill in pixels. */
  radius: number;
}

/** Bloom kernel radius based on intensity. */
function computeKernelRadius(intensity: number): number {
  // Bloom blur radius scales with intensity
  return Math.max(1, Math.round(intensity * 32));
}

/**
 * Evaluate bloom contribution at a given luminance.
 * Returns a BloomRegion centered at the given pixel.
 * @param luminance - The pixel luminance (0.0-1.0).
 * @param x - X position.
 * @param y - Y position.
 * @returns A bloom region or null if luminance is below threshold.
 */
export function calculateBloomRegion(
  luminance: number,
  x: number,
  y: number,
): BloomRegion | null {
  const bloomFactor = evaluateBloom(luminance);
  if (bloomFactor === 0) return null;

  const intensity = getBloomIntensity();
  const regionIntensity = bloomFactor * intensity;

  return {
    x,
    y,
    intensity: regionIntensity,
    radius: computeKernelRadius(regionIntensity),
  };
}

/**
 * Calculate the total bloom area contribution across all regions.
 * @param regions - Array of BloomRegion instances.
 * @returns Total bloom area in pixels.
 */
export function calculateTotalBloomArea(regions: BloomRegion[]): number {
  let totalArea = 0;
  for (const region of regions) {
    totalArea += Math.PI * region.radius * region.radius * region.intensity;
  }
  return totalArea;
}

/**
 * Blend two bloom regions together by averaging intensity and taking the max radius.
 * @param a - First region.
 * @param b - Second region.
 * @returns Combined region.
 */
export function blendBloomRegions(a: BloomRegion, b: BloomRegion): BloomRegion {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    intensity: Math.max(a.intensity, b.intensity),
    radius: Math.max(a.radius, b.radius),
  };
}

/**
 * Create a blur kernel for bloom spill at a given radius.
 * Produces a normalized Gaussian kernel.
 * @param radius - Kernel radius (half-width).
 * @returns Normalized kernel array.
 */
export function createBloomKernel(radius: number): number[] {
  const size = radius * 2 + 1;
  const kernel: number[] = new Array(size);
  let sum = 0;

  for (let i = 0; i < size; i++) {
    const x = i - radius;
    const val = Math.exp(-(x * x) / (2 * radius * radius));
    kernel[i] = val;
    sum += val;
  }

  // Normalize
  for (let i = 0; i < size; i++) {
    kernel[i] /= sum;
  }

  return kernel;
}
