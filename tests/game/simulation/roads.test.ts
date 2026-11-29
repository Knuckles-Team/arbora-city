import { describe, it, expect } from 'vitest';
import { createTileMapData, TILE_MAP_SIZE } from '../../../src/game/types/tile';
import { placeRoads, isRoad } from '../../../src/game/simulation/roads';

describe('GAME-SIMULATION-R003 — Road placement', () => {
  it('should place roads on every 8th row and column', () => {
    const data = createTileMapData();
    placeRoads(data.zones);

    for (let row = 0; row < TILE_MAP_SIZE; row += 8) {
      for (let col = 0; col < TILE_MAP_SIZE; col++) {
        expect(isRoad(data.zones, col, row)).toBe(true);
      }
    }

    for (let col = 0; col < TILE_MAP_SIZE; col += 8) {
      for (let row = 0; row < TILE_MAP_SIZE; row++) {
        expect(isRoad(data.zones, col, row)).toBe(true);
      }
    }
  });

  it('should connect all road tiles', () => {
    const data = createTileMapData();
    const connected = placeRoads(data.zones);
    expect(connected).toBe(true);
  });

  it('should mark non-road tiles as non-road', () => {
    const data = createTileMapData();
    placeRoads(data.zones);
    expect(isRoad(data.zones, 1, 1)).toBe(false);
    expect(isRoad(data.zones, 4, 4)).toBe(false);
  });
});
