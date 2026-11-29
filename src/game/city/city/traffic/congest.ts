// GAME-CITY-TRAFFIC-R005

import { type TrafficVehicle } from './generate.js';
import { type TileMap } from '../../../types/tile.js';

/**
 * Detect traffic congestion around a tile index.
 * Returns true if there are too many vehicles within the radius.
 */
export function detectCongestion(
  vehicles: TrafficVehicle[],
  map: TileMap,
  tileIndex: number,
  radius: number,
  threshold: number,
): boolean {
  const x = tileIndex % map.width;
  const y = Math.floor(tileIndex / map.width);
  let count = 0;

  for (const v of vehicles) {
    const vx = v.tileIndex % map.width;
    const vy = Math.floor(v.tileIndex / map.width);
    const distance = Math.abs(vx - x) + Math.abs(vy - y); // Manhattan distance
    if (distance <= radius) {
      count++;
    }
  }

  return count >= threshold;
}

/**
 * Find congested segments in the map.
 * Returns tile indices of congested locations.
 */
export function findCongestedSegments(
  vehicles: TrafficVehicle[],
  map: TileMap,
  radius: number = 5,
  threshold: number = 5,
): number[] {
  const congested: number[] = [];
  const spacing = 16;

  for (let y = 0; y < map.height; y += spacing) {
    for (let x = 0; x < map.width; x += spacing) {
      if (map.isRoad[x * map.width + y] !== undefined) {
        if (detectCongestion(vehicles, map, x * map.width + y, radius, threshold)) {
          congested.push(x * map.width + y);
        }
      }
    }
  }

  return congested;
}

/**
 * Get congestion level (0.0 to 1.0) for a tile.
 */
export function getCongestionLevel(
  vehicles: TrafficVehicle[],
  map: TileMap,
  tileIndex: number,
  radius: number,
): number {
  const x = tileIndex % map.width;
  const y = Math.floor(tileIndex / map.width);
  let count = 0;

  for (const v of vehicles) {
    const vx = v.tileIndex % map.width;
    const vy = Math.floor(v.tileIndex / map.width);
    const distance = Math.abs(vx - x) + Math.abs(vy - y);
    if (distance <= radius) count++;
  }

  return Math.min(1, count / 20); // Normalize to 1.0 at 20 vehicles
}
