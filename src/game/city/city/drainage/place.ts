// GAME-CITY-DRAINAGE-R001

import { type TileMap, tileIndex, TILE_MAP_SIZE } from '../../../types/tile.js';

/** Drain capacity (tiles of water per tick). */
export type DrainCapacity = number;

/** A storm drain in the city. */
export interface StormDrain {
  /** Unique drain ID. */
  id: number;
  /** Tile index on the map. */
  tileIndex: number;
  /** X coordinate. */
  x: number;
  /** Y coordinate. */
  y: number;
  /** Maximum drainage capacity (tiles/tick). */
  capacity: DrainCapacity;
  /** Current water load (0..capacity). */
  currentLoad: number;
  /** Whether the drain is blocked. */
  blocked: boolean;
  /** Whether the drain is full. */
  full: boolean;
}

/**
 * Place storm drains at low elevation points in the city.
 * Scans the tile map and places drains where elevation is below threshold.
 * @param map - The city tile map.
 * @param maxDrains - Maximum number of drains to place.
 * @param elevationThreshold - Elevation below which drains are placed (0..10).
 * @param idStart - Starting ID for drains.
 * @param spacing - Minimum distance between drains (in tiles).
 * @returns Array of created StormDrain instances.
 */
export function placeStormDrains(
  map: TileMap,
  maxDrains: number = 200,
  elevationThreshold: number = 2.0,
  idStart: number = 0,
  spacing: number = 16,
): StormDrain[] {
  const drains: StormDrain[] = [];
  let nextId = idStart;

  for (let y = 0; y < map.height && drains.length < maxDrains; y += spacing) {
    for (let x = 0; x < map.width && drains.length < maxDrains; x += spacing) {
      const idx = tileIndex(x, y, map.width);
      const elevation = map.elevation[idx];

      // Place drains at low points
      if (elevation < elevationThreshold) {
        drains.push({
          id: nextId++,
          tileIndex: idx,
          x,
          y,
          capacity: 2 + Math.floor(elevationThreshold - elevation),
          currentLoad: 0,
          blocked: false,
          full: false,
        });
      }
    }
  }

  return drains;
}

/**
 * Get a drain by its ID.
 */
export function getDrainById(id: number, drains: StormDrain[]): StormDrain | undefined {
  return drains.find(d => d.id === id);
}

/**
 * Get drains near a tile index (within radius).
 */
export function getDrainsNear(drains: StormDrain[], tileIndex: number, radius: number = 32, mapWidth: number = TILE_MAP_SIZE): StormDrain[] {
  return drains.filter(d => {
    const dx = Math.abs(d.x - (tileIndex % mapWidth));
    const dy = Math.abs(d.y - Math.floor(tileIndex / mapWidth));
    return dx <= radius && dy <= radius;
  });
}

/**
 * Check if any drain is at a given tile.
 */
export function hasDrainAt(tileIndex: number, drains: StormDrain[]): boolean {
  return drains.some(d => d.tileIndex === tileIndex);
}
