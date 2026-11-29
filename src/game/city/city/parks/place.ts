// GAME-CITY-PARKS-R001

import { type TileMap, tileIndex, TileZone } from '../../../types/tile.js';

/** Park type for categorization. */
export const ParkType = {
  Playground: 0,
  Garden: 1,
  SportsField: 2,
  LakePark: 3,
  Forest: 4,
} as const;
export type ParkType = (typeof ParkType)[keyof typeof ParkType];

/** A park on the city tile map. */
export interface CityPark {
  /** Unique park ID. */
  id: number;
  /** Center tile index. */
  tileIndex: number;
  /** Center X. */
  x: number;
  /** Center Y. */
  y: number;
  /** Park type. */
  type: ParkType;
  /** Radius in tiles. */
  radius: number;
  /** Number of park objects in this park. */
  objectCount: number;
  /** Current visitor count. */
  visitorCount: number;
  /** Park condition 0..100. */
  condition: number;
  /** Whether the park is active (open to public). */
  active: boolean;
}

/** Park placement configuration. */
export interface ParkConfig {
  /** Minimum park radius in tiles. */
  minRadius: number;
  /** Maximum park radius in tiles. */
  maxRadius: number;
  /** Minimum area (radius^2 * pi) in tiles. */
  minArea: number;
}

const DEFAULT_CONFIG: ParkConfig = {
  minRadius: 4,
  maxRadius: 12,
  minArea: 50,
};

/**
 * Place a park on the tile map.
 * Finds a suitable location and marks tiles as park zone.
 * @param map - The city tile map.
 * @param id - Unique park identifier.
 * @param parkType - Type of park to place.
 * @param config - Placement configuration.
 * @returns The created CityPark, or undefined if no valid location.
 */
export function placePark(
  map: TileMap,
  id: number,
  parkType: ParkType = ParkType.Playground,
  config: ParkConfig = DEFAULT_CONFIG,
): CityPark | undefined {
  // Find a suitable location: must not overlap roads or water
  const radius = config.minRadius + Math.floor(Math.random() * (config.maxRadius - config.minRadius));

  for (let attempt = 0; attempt < 100; attempt++) {
    const x = Math.floor(Math.random() * (map.width - radius * 2)) + radius;
    const y = Math.floor(Math.random() * (map.height - radius * 2)) + radius;

    if (!isSuitableLocation(map, x, y, radius)) {
      continue;
    }

    return createPark(map, x, y, radius, id, parkType);
  }

  return undefined;
}

/**
 * Check if a location is suitable for a park.
 */
function isSuitableLocation(map: TileMap, x: number, y: number, radius: number): boolean {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx >= map.width || ny < 0 || ny >= map.height) continue;

      const nIdx = tileIndex(nx, ny, map.width);
      const zone = map.zones[nIdx];

      // Parks cannot be placed on roads or water
      if (zone === TileZone.Road || zone === TileZone.Water) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Create a park at a given location, marking tiles on the map.
 */
function createPark(map: TileMap, x: number, y: number, radius: number, id: number, type: ParkType): CityPark {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx >= map.width || ny < 0 || ny >= map.height) continue;

      const nIdx = tileIndex(nx, ny, map.width);
      map.zones[nIdx] = TileZone.Park;
    }
  }

  return {
    id,
    tileIndex: tileIndex(x, y, map.width),
    x,
    y,
    type,
    radius,
    objectCount: 0,
    visitorCount: 0,
    condition: 100,
    active: true,
  };
}

/**
 * Get a park by ID.
 */
export function getParkById(parks: CityPark[], id: number): CityPark | undefined {
  return parks.find(p => p.id === id);
}

/**
 * Get all parks near a tile index (within radius).
 */
export function getParksNear(parks: CityPark[], tileIndex: number, radius: number = 32): CityPark[] {
  const px = tileIndex % 512;
  const py = Math.floor(tileIndex / 512);
  return parks.filter(p => {
    const dx = Math.abs(p.x - px);
    const dy = Math.abs(p.y - py);
    return dx <= p.radius + radius && dy <= p.radius + radius;
  });
}
