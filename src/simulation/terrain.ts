// GAME-SIMULATION-R002 — Noise-based elevation generation (values 0-10)

import { TILE_MAP_SIZE, TILE_MAP_COUNT } from '../types/tile.js';

/** Simple value noise with single octave. */
function hash(x: number, y: number): number {
  // Multiplicative hash for consistent pseudo-random values
  let n = x * 73856093 ^ y * 19349663;
  n = (n ^ (n >> 13)) * 1274126177;
  return (n ^ (n >> 16)) & 0x7fffffff;
}

/** Get noise value at tile coordinates, returning 0-10. */
function noiseValue(x: number, y: number): number {
  const raw = hash(x, y) / 0x7fffffff; // normalize to 0-1
  return Math.floor(raw * 11); // 0 to 10 inclusive
}

/**
 * Generate elevation values for the entire tile map.
 * Each tile gets a noise-based elevation in [0, 10].
 * Values are clamped to ensure valid range.
 */
export function generateTerrain(elevation: Float32Array): void {
  for (let y = 0; y < TILE_MAP_SIZE; y++) {
    for (let x = 0; x < TILE_MAP_SIZE; x++) {
      const index = y * TILE_MAP_SIZE + x;
      let value = noiseValue(x, y);
      // Clamp to [0, 10]
      value = Math.max(0, Math.min(10, value));
      elevation[index] = value;
    }
  }
}
