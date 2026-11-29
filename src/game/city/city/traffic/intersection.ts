// GAME-CITY-TRAFFIC-R003

import { TrafficVehicle, TileMap, tileIndex } from './generate.js';
import { isOnRoadGrid } from '../../../simulation/roads.js';

/**
 * Handle traffic at intersections.
 * At intersections, vehicles yield based on direction priority.
 * Vertical traffic (up/down) has priority over horizontal (left/right).
 */
export function handleIntersection(
  vehicle: TrafficVehicle,
  map: TileMap,
): { yielded: boolean; newDirection?: number } {
  const x = vehicle.tileIndex % map.width;
  const y = Math.floor(vehicle.tileIndex / map.width);

  // Check if at intersection (both row and column are on grid)
  if (!isOnRoadGrid(x, y, 8)) {
    return { yielded: false };
  }

  // At intersection: horizontal traffic yields to vertical
  const isHorizontal = vehicle.direction === 2 || vehicle.direction === 3;
  const isVertical = vehicle.direction === 0 || vehicle.direction === 1;

  // Check for vertical traffic coming from below
  if (isHorizontal && !isOnRoadGrid(x, y + 1, 8)) {
    // Check if there's a vehicle coming from below
    for (const v of findNearbyVehicles(vehicle, map, 3)) {
      if (v !== vehicle && (v.direction === 0 || v.direction === 1) && v.tileIndex !== vehicle.tileIndex) {
        return { yielded: true };
      }
    }
  }

  return { yielded: false };
}

/**
 * Get all vehicles near a given tile index.
 */
function findNearbyVehicles(
  vehicle: TrafficVehicle,
  map: TileMap,
  radius: number,
): TrafficVehicle[] {
  // Placeholder: returns empty for now; actual implementation
  // would take vehicles array as parameter
  return [];
}

/**
 * Check if an intersection is congested.
 */
export function isIntersectionCongested(map: TileMap, x: number, y: number, radius: number = 2): boolean {
  let count = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < map.width && ny >= 0 && ny < map.height) {
        if (map.isRoad[tileIndex(nx, ny, map.width)] && isOnRoadGrid(nx, ny, 8)) {
          count++;
        }
      }
    }
  }
  return count > radius * 2;
}
