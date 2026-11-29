// GAME-CITY-CONSTRUCTION-R003

import { type TileMap } from '../../../types/tile.js';
import { type ConstructionZone } from './place.js';

/**
 * Close a road segment by marking it in the tile map.
 * Returns the tiles that were modified.
 * @param map - The tile map to modify.
 * @param zone - The construction zone.
 * @returns Number of tiles closed.
 */
export function closeRoad(map: TileMap, zone: ConstructionZone): number {
  let closedCount = 0;

  for (const tileIdx of zone.closedTiles) {
    if (map.isRoad[tileIdx] === 1) {
      map.isRoad[tileIdx] = 0;
      map.zones[tileIdx] = 6; // ZoneType.Construction
      closedCount++;
    }
  }

  return closedCount;
}

/**
 * Check if a tile is closed due to a construction zone.
 * @param zone - The zone to check against.
 * @param tileIndex - The tile index to query.
 * @returns true if the tile is blocked by construction.
 */
export function isRoadClosed(zone: ConstructionZone, tileIndex: number): boolean {
  return zone.closedTiles.has(tileIndex);
}

/**
 * Check if any zone closes the given tile index.
 * @param zones - All active construction zones.
 * @param tileIndex - The tile index to check.
 * @returns true if the tile is closed by any zone.
 */
export function isTileBlocked(zones: ConstructionZone[], tileIndex: number): boolean {
  return zones.some(zone => isRoadClosed(zone, tileIndex));
}

/**
 * Close a specific tile manually (not via zone radius).
 * Returns whether the tile was closed.
 * @param map - The tile map.
 * @param tileIndex - The tile to close.
 */
export function closeTile(map: TileMap, tileIndex: number): boolean {
  if (tileIndex < 0 || tileIndex >= map.isRoad.length) {
    return false;
  }
  if (map.isRoad[tileIndex] === 0) {
    return false; // Already closed
  }
  map.isRoad[tileIndex] = 0;
  map.zones[tileIndex] = 6; // ZoneType.Construction
  return true;
}
