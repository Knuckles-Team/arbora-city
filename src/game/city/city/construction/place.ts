// GAME-CITY-CONSTRUCTION-R001

import { TileMap, tileIndex, ZoneType } from '../../../types/tile.js';
import type { Tile } from '../../../types/tile.js';

/** Construction zone on a road segment. */
export interface ConstructionZone {
  /** Unique zone ID. */
  id: number;
  /** Tile index of the zone center. */
  tileIndex: number;
  /** X coordinate. */
  x: number;
  /** Y coordinate. */
  y: number;
  /** Radius in tiles (affects surrounding segments). */
  radius: number;
  /** Progress 0..100. */
  progress: number;
  /** Closed roads blocked during construction. */
  closedTiles: Set<number>;
  /** Whether this zone is complete. */
  complete: boolean;
}

const DEFAULT_RADIUS = 2;

/**
 * Place a construction zone on a road segment.
 * Centers on the given tile and marks nearby tiles as closed.
 * @param map - The city tile map.
 * @param x - X coordinate on the map.
 * @param y - Y coordinate on the map.
 * @param id - Unique zone identifier.
 * @param radius - Optional radius override (default 2).
 * @returns The created ConstructionZone, or undefined if invalid position.
 */
export function placeConstructionZone(
  map: TileMap,
  x: number,
  y: number,
  id: number,
  radius: number = DEFAULT_RADIUS,
): ConstructionZone | undefined {
  const idx = tileIndex(x, y, map.width);

  if (idx < 0 || idx >= map.zones.length) {
    return undefined;
  }

  // Construction zones only place on road tiles
  if (!map.isRoad[idx]) {
    return undefined;
  }

  const closedTiles = new Set<number>();

  // Mark nearby tiles within radius as closed
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < map.width && ny >= 0 && ny < map.height) {
        const nIdx = tileIndex(nx, ny, map.width);
        if (map.isRoad[nIdx]) {
          closedTiles.add(nIdx);
        }
      }
    }
  }

  return {
    id,
    tileIndex: idx,
    x,
    y,
    radius,
    progress: 0,
    closedTiles,
    complete: false,
  };
}

/**
 * Place multiple construction zones along a road grid.
 * @param map - The city tile map.
 * @param positions - Array of [x, y] pairs.
 * @param idStart - Starting ID.
 * @returns Array of successfully placed zones.
 */
export function placeMultipleZones(
  map: TileMap,
  positions: [number, number][],
  idStart: number = 0,
): ConstructionZone[] {
  const zones: ConstructionZone[] = [];
  for (let i = 0; i < positions.length; i++) {
    const zone = placeConstructionZone(map, positions[i][0], positions[i][1], idStart + i);
    if (zone) {
      zones.push(zone);
    }
  }
  return zones;
}

/**
 * Get the tile index at a given offset from the zone center.
 */
export function zoneTileOffset(zone: ConstructionZone, offsetX: number, offsetY: number): number {
  return tileIndex(zone.x + offsetX, zone.y + offsetY, 512);
}
