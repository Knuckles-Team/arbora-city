// spec: CITY-WORLD-R118
import { describe, it, expect } from 'vitest';
import { createTileMapData } from '../../../src/game/types/tile';
import { generateTerrain } from '../../../src/game/simulation/terrain';

describe('CITY-WORLD-R118 — Terrain generation', () => {
  it('should generate elevation values between 0 and 10', () => {
    const data = createTileMapData();
    generateTerrain(data.elevation);

    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < data.elevation.length; i++) {
      const val = data.elevation[i];
      if (val < min) min = val;
      if (val > max) max = val;
    }
    expect(min).toBeGreaterThanOrEqual(0);
    expect(max).toBeLessThanOrEqual(10);
  });

  it('should generate different values for different positions', () => {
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

  it('should be deterministic for the same seed', () => {
    const data1 = createTileMapData();
    generateTerrain(data1.elevation);

    const data2 = createTileMapData();
    generateTerrain(data2.elevation);

    // One comparison of the two buffers, not one expect per cell.
    expect(Buffer.from(data1.elevation.buffer).equals(Buffer.from(data2.elevation.buffer))).toBe(true);
  });
});
