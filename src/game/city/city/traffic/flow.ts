// GAME-CITY-TRAFFIC-R002

import { TrafficVehicle, TileMap, tileIndex, isValidPosition } from '../types/traffic/generate.js';
import type { TileMap } from '../../../types/tile.js';

// Re-export TileMap since generate.ts imports it but we need it here too
import { tileIndex as _tileIndex, isValidPosition as _isValidPosition } from '../../../types/tile.js';

/**
 * Simulate vehicle flow: move vehicles along their road direction.
 * Returns the number of vehicles that moved successfully.
 */
export function simulateVehicleFlow(
  vehicles: TrafficVehicle[],
  map: TileMap,
): number {
  let movedCount = 0;

  for (const vehicle of vehicles) {
    if (vehicle.stalled) continue;

    const x = vehicle.tileIndex % map.width;
    const y = Math.floor(vehicle.tileIndex / map.width);
    let nextX = x;
    let nextY = y;

    // Move based on direction
    switch (vehicle.direction) {
      case 0: nextY--; break;    // Up
      case 1: nextY++; break;    // Down
      case 2: nextX--; break;    // Left
      case 3: nextX++; break;    // Right
    }

    // Check bounds and road access
    if (isValidPosition(nextX, nextY, map.width, map.height) &&
        map.isRoad[tileIndex(nextX, nextY, map.width)]) {
      vehicle.tileIndex = tileIndex(nextX, nextY, map.width);
      movedCount++;
    } else {
      // At edge of map: stop or wrap
      vehicle.stalled = true;
    }
  }

  return movedCount;
}

/**
 * Check if a vehicle is on an accessible road.
 */
export function isVehicleOnRoad(vehicle: TrafficVehicle, map: TileMap): boolean {
  return vehicle.tileIndex >= 0 && vehicle.tileIndex < map.isRoad.length && map.isRoad[vehicle.tileIndex];
}

/**
 * Unstall a vehicle at the map boundary by placing it at a random road tile.
 */
export function respawnStalledVehicle(vehicle: TrafficVehicle, map: TileMap, seed: number): void {
  const rand = (seed + vehicle.id) % map.isRoad.length;
  for (let i = 0; i < map.isRoad.length; i++) {
    const idx = (rand + i) % map.isRoad.length;
    if (map.isRoad[idx]) {
      vehicle.tileIndex = idx;
      vehicle.stalled = false;
      return;
    }
  }
}
