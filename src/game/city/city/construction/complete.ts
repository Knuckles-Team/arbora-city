// GAME-CITY-CONSTRUCTION-R005

import { TileMap, tileIndex } from '../../../types/tile.js';
import { ConstructionZone } from './place.js';
import { closeRoad } from './close.js';

/**
 * Complete a construction zone and reopen the road.
 * @param map - The tile map to restore.
 * @param zone - The zone to complete.
 * @param originalRoadTiles - Map of tileIndex -> wasRoad (saved before closing).
 * @returns The completed zone.
 */
export function completeConstruction(
  map: TileMap,
  zone: ConstructionZone,
  originalRoadTiles: Map<number, boolean>,
): ConstructionZone {
  zone.complete = true;
  zone.progress = 100;

  // Reopen all tiles that were road before construction
  for (const tileIdx of zone.closedTiles) {
    const wasRoad = originalRoadTiles.get(tileIdx);
    if (wasRoad === true) {
      map.isRoad[tileIdx] = 1;
      map.zones[tileIdx] = 3; // ZoneType.Road
    } else {
      // Non-road tiles revert to their zone type
      map.zones[tileIdx] = 0; // ZoneType.Empty
    }
  }

  zone.closedTiles.clear();
  return zone;
}

/**
 * Complete all finished zones in the list.
 * @param map - The tile map.
 * @param zones - Zones to complete.
 * @param originalRoadTiles - Mapping of tile indices.
 * @returns Number of zones completed.
 */
export function completeAllZones(
  map: TileMap,
  zones: ConstructionZone[],
  originalRoadTiles: Map<number, boolean>,
): number {
  let completed = 0;
  for (const zone of zones) {
    if (zone.complete) {
      continue;
    }
    if (zone.progress >= 100) {
      completeConstruction(map, zone, originalRoadTiles);
      completed++;
    }
  }
  return completed;
}

/**
 * Get the zone that is ready for completion (progress >= 100 but not yet complete).
 */
export function getZoneReadyForCompletion(zone: ConstructionZone): boolean {
  return zone.progress >= 100 && !zone.complete;
}

/**
 * Snapshot the road state of all tiles within a zone's radius before construction.
 * This is used for restoration on completion.
 * @param map - The tile map.
 * @param zone - The construction zone.
 * @returns Map of tileIndex -> wasRoad.
 */
export function snapshotRoadState(map: TileMap, zone: ConstructionZone): Map<number, boolean> {
  const snapshot = new Map<number, boolean>();
  for (let dy = -zone.radius; dy <= zone.radius; dy++) {
    for (let dx = -zone.radius; dx <= zone.radius; dx++) {
      const nx = zone.x + dx;
      const ny = zone.y + dy;
      if (nx >= 0 && nx < map.width && ny >= 0 && ny < map.height) {
        const idx = tileIndex(nx, ny, map.width);
        snapshot.set(idx, map.isRoad[idx] === 1);
      }
    }
  }
  return snapshot;
}
