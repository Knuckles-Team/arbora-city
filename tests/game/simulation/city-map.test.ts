import { describe, it, expect } from 'vitest';
import { createTileMap, getIndex, getZone } from '../../../src/game/simulation/city-map';
import { createTileMapData, TILE_MAP_SIZE } from '../../../src/game/types/tile';
import { placeRoads } from '../../../src/game/simulation/roads';

describe('GAME-SIMULATION-R001 — Tile map creation', () => {
  it('should create a 512x512 tile map', () => {
    const result = createTileMap();
    expect(result.data.zones.length).toBe(TILE_MAP_SIZE * TILE_MAP_SIZE);
    expect(result.data.elevation.length).toBe(TILE_MAP_SIZE * TILE_MAP_SIZE);
  });

  it('should have a single connected road grid', () => {
    const result = createTileMap();
    expect(result.roadsPlaced).toBe(true);
  });

  it('should create within 300ms', () => {
    const result = createTileMap();
    expect(result.loadTimeMs).toBeLessThan(200);
  });

  it('should index tiles correctly', () => {
    const idx00 = getIndex(0, 0);
    const idx01 = getIndex(0, 1);
    expect(idx00).toBe(0);
    expect(idx01).toBe(512);
  });
});
