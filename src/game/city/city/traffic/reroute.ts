// GAME-CITY-TRAFFIC-R006

import type { TrafficVehicle } from './generate.js';
import { type TileMap, tileIndex, isValidPosition } from '../../../types/tile.js';

/**
 * Reroute vehicles around a congested tile.
 * Shifts vehicle to an adjacent road tile that is not congested.
 */
export function rerouteTraffic(
  vehicles: TrafficVehicle[],
  map: TileMap,
  congestedIndex: number,
  radius: number,
): number {
  let rerouted = 0;
  const cx = congestedIndex % map.width;
  const cy = Math.floor(congestedIndex / map.width);

  for (const vehicle of vehicles) {
    const vx = vehicle.tileIndex % map.width;
    const vy = Math.floor(vehicle.tileIndex / map.width);
    const distance = Math.abs(vx - cx) + Math.abs(vy - cy);

    if (distance <= radius) {
      // Find an alternative direction
      const alternatives = getAlternatives(vehicle, map);
      if (alternatives.length > 0) {
        vehicle.tileIndex = alternatives[0];
        rerouted++;
      }
    }
  }

  return rerouted;
}

/**
 * Get alternative tiles for a vehicle direction.
 */
function getAlternatives(vehicle: TrafficVehicle, map: TileMap): number[] {
  const x = vehicle.tileIndex % map.width;
  const y = Math.floor(vehicle.tileIndex / map.width);
  const alternatives: number[] = [];

  const directions = [
    { dx: 0, dy: -1 }, // Up
    { dx: 0, dy: 1 },  // Down
    { dx: -1, dy: 0 }, // Left
    { dx: 1, dy: 0 },  // Right
  ];

  for (const dir of directions) {
    const nx = x + dir.dx;
    const ny = y + dir.dy;
    if (isValidPosition(nx, ny, map.width, map.height) && map.isRoad[tileIndex(nx, ny, map.width)]) {
      alternatives.push(tileIndex(nx, ny, map.width));
    }
  }

  return alternatives;
}

/**
 * Find the best path away from congestion.
 * Uses simple flood-fill to find the furthest accessible road tile.
 */
export function findEscapePath(
  _vehicles: TrafficVehicle[],
  map: TileMap,
  startTile: number,
  congestedTiles: number[],
  maxDepth: number,
): number {
  const congestedSet = new Set(congestedTiles);
  const visited = new Set<number>();
  const queue: { tile: number; depth: number }[] = [{ tile: startTile, depth: 0 }];
  let bestTile = startTile;

  while (queue.length > 0) {
    const { tile, depth } = queue.shift()!;

    if (depth > maxDepth) break;
    if (visited.has(tile)) continue;
    visited.add(tile);

    if (!congestedSet.has(tile)) {
      bestTile = tile;
    }

    const x = tile % map.width;
    const y = Math.floor(tile / map.width);
    const dirs = [{ dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }];

    for (const d of dirs) {
      const nx = x + d.dx;
      const ny = y + d.dy;
      if (isValidPosition(nx, ny, map.width, map.height) &&
          map.isRoad[tileIndex(nx, ny, map.width)] &&
          !visited.has(tileIndex(nx, ny, map.width))) {
        queue.push({ tile: tileIndex(nx, ny, map.width), depth: depth + 1 });
      }
    }
  }

  return bestTile;
}
