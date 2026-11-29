// GAME-SIMULATION-R001 — Tile map creation with 512x512 grid
// GAME-SIMULATION-R001.1 — Load time measurement under 200ms

import {
  TILE_MAP_SIZE,
  TILE_MAP_COUNT,
  createTileMapData,
  indexToCoordinates,
  coordinatesToIndex,
} from '../types/tile.js';
import { generateTerrain } from './terrain.js';
import { placeRoads } from './roads.js';
import { assignZones } from './zones.js';

/** Tile map creation result with all data and metadata. */
export interface TileMapResult {
  data: ReturnType<typeof createTileMapData>;
  /** Whether roads are placed on every eighth tile. */
  roadsPlaced: boolean;
  /** Total count of road tiles. */
  roadTileCount: number;
  /** Load time in milliseconds. */
  loadTimeMs: number;
}

/**
 * Create the full tile map: allocate buffers, generate terrain, place roads, assign zones.
 * Target: under 200ms for the full 512x512 map.
 */
export function createTileMap(): TileMapResult {
  const startTime = performance.now();

  const data = createTileMapData();

  // Phase 1: Terrain generation (noise-based elevation)
  generateTerrain(data);

  // Phase 2: Road placement (every 8th row and column)
  const roadsPlaced = placeRoads(data.zones);

  // Phase 3: Zone assignment for non-road tiles
  assignZones(data);

  // Calculate load time
  const loadTimeMs = performance.now() - startTime;

  // Count road tiles
  let roadTileCount = 0;
  for (let i = 0; i < TILE_MAP_COUNT; i++) {
    if (data.zones[i] === 3) roadTileCount++;
  }

  return {
    data,
    roadsPlaced,
    roadTileCount,
    loadTimeMs,
  };
}

/**
 * Get a tile's zone type by coordinates.
 * @returns zone value (0=Residential, 1=Commercial, 2=Industrial, 3=Road)
 */
export function getZone(data: ReturnType<typeof createTileMapData>, x: number, y: number): number {
  const index = coordinatesToIndex(x, y);
  if (index < 0 || index >= TILE_MAP_COUNT) return 3; // out of bounds treated as road
  return data.zones[index];
}

/**
 * Get a tile's elevation by coordinates.
 */
export function getElevation(data: ReturnType<typeof createTileMapData>, x: number, y: number): number {
  const index = coordinatesToIndex(x, y);
  if (index < 0 || index >= TILE_MAP_COUNT) return 0;
  return data.elevation[index];
}

/**
 * Get linear index for a tile coordinate.
 */
export function getIndex(x: number, y: number): number {
  return coordinatesToIndex(x, y);
}

/**
 * Check if a tile is accessible (not an obstacle).
 * Road tiles are always accessible.
 */
export function isAccessible(data: ReturnType<typeof createTileMapData>, x: number, y: number): boolean {
  if (x < 0 || x >= TILE_MAP_SIZE || y < 0 || y >= TILE_MAP_SIZE) return false;
  const index = coordinatesToIndex(x, y);
  return data.zones[index] === 3; // road tiles are accessible
}
