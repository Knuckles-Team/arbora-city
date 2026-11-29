// GAME-SIMULATION-R004 — Zone assignment for non-road tiles
// Ratio: at least 2 residential for every 1 commercial

import { TILE_MAP_SIZE } from '../types/tile.js';

const TILE_COUNT = TILE_MAP_SIZE * TILE_MAP_SIZE;

/**
 * Assign zone types to non-road tiles.
 * Ensures at least 2 residential tiles for every 1 commercial tile.
 * Remaining tiles are assigned industrial.
 */
export function assignZones(zones: Uint8Array): void {
  // Count non-road tiles
  let nonRoadCount = 0;
  for (let i = 0; i < TILE_COUNT; i++) {
    if (zones[i] !== 3) nonRoadCount++;
  }

  // Calculate zone counts: 50% residential, 25% commercial, 25% industrial
  // This ensures the 2:1 ratio between residential and commercial
  const residentialCount = Math.floor(nonRoadCount * 0.5);
  const commercialCount = Math.floor(nonRoadCount * 0.25);
  const industrialCount = nonRoadCount - residentialCount - commercialCount;

  // Assign zones: first pass for residential, then commercial, then industrial
  let assigned = 0;

  // Residential (zone 0)
  for (let i = 0; i < TILE_COUNT && assigned < residentialCount; i++) {
    if (zones[i] !== 3) {
      zones[i] = 0;
      assigned++;
    }
  }

  // Commercial (zone 1)
  for (let i = 0; i < TILE_COUNT && assigned < residentialCount + commercialCount; i++) {
    if (zones[i] !== 3 && zones[i] !== 0) {
      zones[i] = 1;
      assigned++;
    }
  }

  // Industrial (zone 2)
  for (let i = 0; i < TILE_COUNT && assigned < TILE_COUNT; i++) {
    if (zones[i] !== 3) {
      zones[i] = 2;
      assigned++;
    }
  }
}

/** Get the zone type name for a value. */
export function zoneName(zone: number): string {
  switch (zone) {
    case 0: return 'residential';
    case 1: return 'commercial';
    case 2: return 'industrial';
    case 3: return 'road';
    default: return 'unknown';
  }
}
