// GAME-SIMULATION-R001 — Tile type definition for the 512x512 tile map
// GAME-SIMULATION-R001.1 — Tile type with zone, elevation, and road fields

/** Zone type constants for tile map tiles. */
export const TileZone = {
  Residential: 0,
  Commercial: 1,
  Industrial: 2,
  Road: 3,
  Water: 4,
  Park: 5,
} as const;
export type TileZone = (typeof TileZone)[keyof typeof TileZone];

/** A single tile in the 512x512 map. */
export interface Tile {
  /** Zone type: residential, commercial, industrial, or road. */
  zone: TileZone;
  /** Elevation value, clamped between 0 and 10. */
  elevation: number;
  /** Whether this tile is a road segment. */
  road: boolean;
}

/** Dimensions for the tile map grid. */
export const TILE_MAP_SIZE = 512;
export const TILE_MAP_COUNT = TILE_MAP_SIZE * TILE_MAP_SIZE; // 262144

/** Tile map using typed arrays for memory efficiency. */
export interface TileMapData {
  /** Zone bytes: Uint8Array(262144). */
  zones: Uint8Array;
  /** Elevation floats: Float32Array(262144). */
  elevation: Float32Array;
}

/** Create an empty tile map data structure. */
export function createTileMapData(): TileMapData {
  return {
    zones: new Uint8Array(TILE_MAP_COUNT),
    elevation: new Float32Array(TILE_MAP_COUNT),
  };
}

/** Get tile coordinates from a linear index. */
export function indexToCoordinates(index: number): { x: number; y: number } {
  return {
    x: index % TILE_MAP_SIZE,
    y: Math.floor(index / TILE_MAP_SIZE),
  };
}

/** Get linear index from tile coordinates. */
export function coordinatesToIndex(x: number, y: number): number {
  return y * TILE_MAP_SIZE + x;
}

/** A rectangular tile map of arbitrary size, as used by the city systems. */
export interface TileMap {
  width: number;
  height: number;
  /** Zone value per tile (see TileZone). */
  zones: Uint8Array;
  /** Elevation per tile. */
  elevation: Float32Array;
  /** Non-zero where the tile is a road. */
  isRoad: Uint8Array;
}

/** Create an empty tile map of the given dimensions. */
export function createTileMap(width: number, height: number): TileMap {
  const count = width * height;
  return {
    width,
    height,
    zones: new Uint8Array(count),
    elevation: new Float32Array(count),
    isRoad: new Uint8Array(count),
  };
}

/** Linear tile index for coordinates in a map of the given width. */
export function tileIndex(x: number, y: number, width: number): number {
  return y * width + x;
}

/** True when (x, y) lies inside a width by height grid. */
export function isValidPosition(x: number, y: number, width: number, height: number): boolean {
  return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < width && y < height;
}
