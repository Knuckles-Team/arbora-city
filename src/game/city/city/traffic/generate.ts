// GAME-CITY-TRAFFIC-R001

import { TileMap, tileIndex, isValidPosition } from '../../../types/tile.js';

/** A traffic vehicle on a road segment. */
export interface TrafficVehicle {
  /** Unique vehicle ID. */
  id: number;
  /** Current tile index. */
  tileIndex: number;
  /** Direction: 0=up, 1=down, 2=left, 3=right. */
  direction: number;
  /** Speed in tiles per tick. */
  speed: number;
  /** Whether the vehicle is stalled. */
  stalled: boolean;
}

/** Traffic generation configuration. */
export interface TrafficConfig {
  /** Maximum number of vehicles. */
  maxVehicles: number;
  /** Vehicles per road segment. */
  density: number;
}

const DEFAULT_MAX_VEHICLES = 500;
const DEFAULT_DENSITY = 2;

/** Seeded random. */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

/**
 * Generate traffic vehicles on road tiles.
 * Places vehicles at road tile positions based on density.
 */
export function generateTraffic(
  map: TileMap,
  config: TrafficConfig = { maxVehicles: DEFAULT_MAX_VEHICLES, density: DEFAULT_DENSITY },
): TrafficVehicle[] {
  const rand = seededRandom(99999);
  const vehicles: TrafficVehicle[] = [];
  let vehicleId = 0;

  // Find road tiles and place vehicles at intervals
  const roadInterval = Math.max(1, Math.floor(map.isRoad.length / (config.maxVehicles * config.density)));
  let count = 0;

  for (let i = 0; i < map.isRoad.length && count < config.maxVehicles; i++) {
    if (map.isRoad[i] && i % roadInterval === 0) {
      const x = i % map.width;
      const y = Math.floor(i / map.width);

      // Determine direction based on road grid
      let direction: number = 1; // Default down
      if (x % 8 === 0 && y % 8 !== 0) direction = 0; // Up on vertical roads
      else if (y % 8 === 0 && x % 8 !== 0) direction = 2; // Left on horizontal roads
      else direction = 3; // Right on intersections

      vehicles.push({
        id: vehicleId++,
        tileIndex: i,
        direction,
        speed: 0.5 + rand() * 0.5, // Speed between 0.5 and 1.0
        stalled: false,
      });
      count++;
    }
  }

  return vehicles;
}

/** Get all vehicles on a specific road segment (row or column). */
export function getVehiclesOnRoadSegment(
  vehicles: TrafficVehicle[],
  map: TileMap,
  axis: 'row' | 'column',
  position: number,
): TrafficVehicle[] {
  return vehicles.filter((v) => {
    const x = v.tileIndex % map.width;
    const y = Math.floor(v.tileIndex / map.width);
    return axis === 'row' ? y === position : x === position;
  });
}

/** Count vehicles by direction. */
export function countByDirection(vehicles: TrafficVehicle[]): Record<number, number> {
  const counts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (const v of vehicles) {
    counts[v.direction] = (counts[v.direction] || 0) + 1;
  }
  return counts;
}
