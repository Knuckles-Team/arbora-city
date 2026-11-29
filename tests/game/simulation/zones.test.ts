import { describe, it, expect } from 'vitest';
import { createTileMapData, TILE_MAP_SIZE } from '../../../src/game/types/tile';
import { placeRoads } from '../../../src/game/simulation/roads';
import { assignZones, zoneName } from '../../../src/game/simulation/zones';

describe('GAME-SIMULATION-R004 — Zone assignment', () => {
  it('should assign zones to all non-road tiles', () => {
    const data = createTileMapData();
    placeRoads(data.zones);
    assignZones(data.zones);

    const unassigned: number[] = [];
    for (let i = 0; i < TILE_MAP_SIZE * TILE_MAP_SIZE; i++) {
      if (data.zones[i] !== 3 && ![0, 1, 2].includes(data.zones[i])) {
        unassigned.push(i);
      }
    }
    expect(unassigned).toEqual([]);
  });

  it('should have at least 2 residential for every 1 commercial', () => {
    const data = createTileMapData();
    placeRoads(data.zones);
    assignZones(data.zones);

    let residential = 0;
    let commercial = 0;

    for (let i = 0; i < data.zones.length; i++) {
      if (data.zones[i] === 0) residential++;
      else if (data.zones[i] === 1) commercial++;
    }

    expect(residential).toBeGreaterThanOrEqual(commercial * 2);
  });

  it('should name zone types correctly', () => {
    expect(zoneName(0)).toBe('residential');
    expect(zoneName(1)).toBe('commercial');
    expect(zoneName(2)).toBe('industrial');
    expect(zoneName(3)).toBe('road');
    expect(zoneName(99)).toBe('unknown');
  });
});
