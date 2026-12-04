// CITY-CRAFT-R005.11 — Show player position on the map
// spec: CITY-CRAFT-R005.11

import { type PlayerPosition } from '../types.js';
import { type MapViewState, isMapOpen } from './open.js';

/**
 * Convert world coordinates to map coordinates based on zoom level.
 */
export function worldToMapCoords(
  worldPos: PlayerPosition,
  zoomLevel: number,
  mapAreaSize: number,
): { x: number; y: number } {
  let divisor = 1;
  for (let i = 0; i < zoomLevel; i++) divisor *= 4; // Each zoom level doubles the visible area
  const scale = mapAreaSize / divisor;
  return {
    x: worldPos.x * scale + mapAreaSize / 2,
    y: worldPos.y * scale + mapAreaSize / 2,
  };
}

/**
 * Update player position on the map.
 * Returns the current player position on the map, or null if the map is closed.
 */
export function updatePlayerOnMap(
  mapState: MapViewState,
  worldPos: PlayerPosition,
  mapAreaSize: number,
): { x: number; y: number } | null {
  if (!isMapOpen(mapState) || !mapState.mapDefinition) {
    return null;
  }

  return worldToMapCoords(worldPos, mapState.zoomLevel, mapAreaSize);
}

/**
 * Check if the player position is within the visible map bounds.
 */
export function isInMapBounds(
  mapCoords: { x: number; y: number },
  mapAreaSize: number,
): boolean {
  return (
    mapCoords.x >= 0 &&
    mapCoords.x <= mapAreaSize &&
    mapCoords.y >= 0 &&
    mapCoords.y <= mapAreaSize
  );
}

/**
 * Calculate distance between two points on the map (Euclidean).
 */
export function mapDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}
