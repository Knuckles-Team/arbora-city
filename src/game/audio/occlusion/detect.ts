// GAME-AUDIO-OCCLUSION-R001 — Detect occlusion between a sound and listener

import type { AudioPosition } from '../types.js';

/**
 * Occlusion hit result.
 */
export interface OcclusionHit {
  /** Distance to the blocking surface. */
  distance: number;
  /** Whether the surface blocks sound. */
  blocking: boolean;
  /** Occlusion value 0-1 (1 = fully blocked). */
  occlusion: number;
}

/** Simple occlusion map (world → occlusion value). */
const occlusionMap = new Map<string, number>();

/** Quantize a position to the 1-unit grid cell that holds occluders. */
function cellKey(x: number, y: number, z: number): string {
  // `+ 0` folds -0 into 0 so both sides of the ray build identical keys.
  return `${Math.round(x) + 0},${Math.round(y) + 0},${Math.round(z) + 0}`;
}

/** Ray sampling interval, in world units. Half a cell so no cell is skipped. */
const SAMPLE_INTERVAL = 0.5;

/**
 * Register an occluding surface at a position.
 * @param position — 3D position of the surface
 * @param occlusion — occlusion value (0 = no occlusion, 1 = fully occluded)
 */
export function addOcclusion(position: AudioPosition, occlusion: number): void {
  occlusionMap.set(cellKey(position.x, position.y, position.z), occlusion);
}

/**
 * Check if there is occlusion along a ray from source to listener.
 * Simple distance-based occlusion check.
 * @param sourcePosition — position of the sound source
 * @param listenerPosition — position of the listener
 * @returns occlusion hit or null (no occlusion)
 */
export function detectOcclusion(
  sourcePosition: AudioPosition,
  listenerPosition: AudioPosition,
): OcclusionHit | null {
  const dx = listenerPosition.x - sourcePosition.x;
  const dy = listenerPosition.y - sourcePosition.y;
  const dz = listenerPosition.z - sourcePosition.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  // Check occlusion map entries along the ray
  const steps = Math.max(Math.ceil(distance / SAMPLE_INTERVAL), 1);
  let maxOcclusion = 0;

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const checkX = sourcePosition.x + dx * t;
    const checkY = sourcePosition.y + dy * t;
    const checkZ = sourcePosition.z + dz * t;
    const occ = occlusionMap.get(cellKey(checkX, checkY, checkZ));
    if (occ !== undefined && occ > maxOcclusion) {
      maxOcclusion = occ;
    }
  }

  if (maxOcclusion > 0) {
    return {
      distance: Math.min(distance, 2),
      blocking: maxOcclusion > 0.5,
      occlusion: maxOcclusion,
    };
  }

  return null;
}

/**
 * Clear all registered occlusions.
 */
export function clearOcclusions(): void {
  occlusionMap.clear();
}
