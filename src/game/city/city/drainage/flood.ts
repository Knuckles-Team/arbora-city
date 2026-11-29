// GAME-CITY-DRAINAGE-R003

import { type TileMap, tileIndex } from '../../../types/tile.js';
import { type StormDrain } from './place.js';

/** A flooded tile on the map. */
export interface FloodEvent {
  /** Tile index of the flood center. */
  tileIndex: number;
  /** Flood severity 0..1. */
  severity: number;
  /** Number of affected tiles. */
  affectedCount: number;
  /** Whether the flood is spreading. */
  spreading: boolean;
}

/**
 * Detect flooding in areas with poor drainage.
 * Floods occur when water level exceeds capacity of nearby drains.
 * @param map - The tile map.
 * @param drains - Active storm drains.
 * @param waterLevels - Water level per tile.
 * @param floodThreshold - Water level at which flooding is detected.
 * @returns Array of detected flood events.
 */
export function detectFlooding(
  map: TileMap,
  drains: StormDrain[],
  waterLevels: Float32Array,
  floodThreshold: number = 1.0,
): FloodEvent[] {
  const floods: FloodEvent[] = [];
  const visited = new Set<number>();

  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const idx = tileIndex(x, y, map.width);
      if (visited.has(idx)) continue;

      const water = waterLevels[idx];
      if (water < floodThreshold) continue;

      // Check if any drain can handle this water
      const nearbyDrains = getNearbyDrains(x, y, 16, drains);
      const totalCapacity = nearbyDrains.reduce((sum, d) => {
        if (d.blocked || d.full) return sum;
        return sum + (d.capacity - d.currentLoad);
      }, 0);

      if (totalCapacity < water * 2) {
        // Area has more water than drains can handle
        const flood = traceFlood(map, x, y, waterLevels, floodThreshold, visited);
        if (flood.affectedCount > 0) {
          floods.push(flood);
        }
      }
    }
  }

  return floods;
}

/**
 * Trace a flood area by flooding connected tiles.
 * @param map - The tile map.
 * @param startX - Starting X.
 * @param startY - Starting Y.
 * @param waterLevels - Water level array.
 * @param threshold - Minimum water level to be considered flooded.
 * @param visited - Set to track visited tiles.
 * @returns FloodEvent describing the area.
 */
function traceFlood(
  map: TileMap,
  startX: number,
  startY: number,
  waterLevels: Float32Array,
  threshold: number,
  visited: Set<number>,
): FloodEvent {
  const floodTiles: number[] = [];
  const queue: [number, number][] = [[startX, startY]];
  let maxWater = 0;

  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    const idx = tileIndex(x, y, map.width);

    if (visited.has(idx)) continue;
    visited.add(idx);

    if (x < 0 || x >= map.width || y < 0 || y >= map.height) continue;
    if (waterLevels[idx] < threshold) continue;

    floodTiles.push(idx);
    maxWater = Math.max(maxWater, waterLevels[idx]);

    // Add unvisited neighbors
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      queue.push([x + dx, y + dy]);
    }
  }

  return {
    tileIndex: tileIndex(startX, startY, map.width),
    severity: Math.min(1, maxWater / 5),
    affectedCount: floodTiles.length,
    spreading: floodTiles.length > 10,
  };
}

/**
 * Count total flooded tiles.
 */
export function countFloodedTiles(waterLevels: Float32Array, threshold: number = 1.0): number {
  let count = 0;
  for (let i = 0; i < waterLevels.length; i++) {
    if (waterLevels[i] >= threshold) count++;
  }
  return count;
}

/**
 * Get drains within a radius of a tile position.
 */
function getNearbyDrains(x: number, y: number, radius: number, drains: StormDrain[]): StormDrain[] {
  return drains.filter(d => {
    const dx = Math.abs(d.x - x);
    const dy = Math.abs(d.y - y);
    return dx <= radius && dy <= radius;
  });
}
