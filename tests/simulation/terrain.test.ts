import { describe, it, expect } from 'vitest';
import { createTileMapData } from '../../src/types/tile';
import { generateTerrain } from '../../src/simulation/terrain';

describe('GAME-SIMULATION-R002 — Terrain generation', () => {
  it('should generate elevation values between 0 and 10', { timeout: 30000 }, () => {
    const data = createTileMapData();
    generateTerrain(data.elevation);

    for (let i = 0; i < data.elevation.length; i++) {
      const val = data.elevation[i];
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(10);
    }
  });

  it('should generate different values for different positions', { timeout: 30000 }, () => {
    const data = createTileMapData();
    generateTerrain(data.elevation);

    let different = false;
    for (let i = 0; i < data.elevation.length - 1; i++) {
      if (data.elevation[i] !== data.elevation[i + 1]) {
        different = true;
        break;
      }
    }
    expect(different).toBe(true);
  });

  it('should be deterministic for the same seed', { timeout: 30000 }, () => {
    const data1 = createTileMapData();
    generateTerrain(data1.elevation);

    const data2 = createTileMapData();
    generateTerrain(data2.elevation);

    for (let i = 0; i < data1.elevation.length; i++) {
      expect(data1.elevation[i]).toBe(data2.elevation[i]);
    }
  });
});
