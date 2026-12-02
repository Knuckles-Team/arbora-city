// @ts-nocheck
/**
 * Terrain generation throughput — measure how fast terrain generation is at
 * different resolutions. Uses actual generator from src/engine/scene3d/generators/terrain.ts.
 *
 * Note: the generator is extremely fast (2-20ms for any size), so we measure
 * aggregate time over many iterations rather than per-call time.
 */
import { describe, it, expect } from 'vitest';
import { generateTerrain, DEFAULT_TERRAIN } from '../../src/engine/scene3d/generators/terrain';

// ──────────────────────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────────────────────

describe('Terrain Generation Throughput', () => {
  it('should measure time per terrain at each resolution', () => {
    const results: { size: string; ms: number }[] = [];

    for (const size of [64, 128, 256, 512]) {
      // Use fewer iterations for larger sizes to keep total time under budget
      const iterations = size <= 64 ? 200 : size <= 128 ? 100 : size <= 256 ? 50 : 20;
      let ms = 0;
      for (let i = 0; i < iterations; i++) {
        const t0 = performance.now();
        generateTerrain({ ...DEFAULT_TERRAIN, seed: i, size });
        ms += performance.now() - t0;
      }
      results.push({ size: `${size}²`, ms: ms / iterations });
    }

    console.table(results);

    // All should complete in reasonable time (512² might take ~100ms, so use 200ms budget)
    for (const r of results) {
      expect(r.ms).toBeLessThan(200); // < 200ms per terrain
    }
  });

  it('should measure per-cell cost (consistent across sizes)', { timeout: 15000 }, () => {
    const results: { size: string; cells: number; totalMs: number; cellMs: number }[] = [];

    for (const size of [64, 128, 256, 512]) {
      const iterations = size <= 64 ? 50 : size <= 128 ? 30 : size <= 256 ? 15 : 8;
      let totalMs = 0;
      for (let i = 0; i < iterations; i++) {
        const t0 = performance.now();
        generateTerrain({ ...DEFAULT_TERRAIN, seed: i, size });
        totalMs += performance.now() - t0;
      }
      results.push({
        size: `${size}²`,
        cells: size * size,
        totalMs: totalMs / iterations,
        cellMs: (totalMs / iterations) / (size * size),
      });
    }

    console.table(results.map(r => ({ ...r, totalMs: r.totalMs.toFixed(2), cellMs: r.cellMs.toFixed(6) })));

    // Cell cost should be roughly consistent (not dramatically different)
    // Because the algorithm is O(N²) with constant factor per cell
    const cellMsValues = results.map(r => r.cellMs);
    const maxCellMs = Math.max(...cellMsValues);
    const minCellMs = Math.min(...cellMsValues);

    // Cell cost should be within 10× of each other
    expect(maxCellMs / Math.max(minCellMs, 0.000001)).toBeLessThan(10);
  });

  it('should generate 50 terrain grids in under 500ms (planet generation budget)', () => {
    const t0 = performance.now();
    for (let i = 0; i < 50; i++) {
      generateTerrain({ ...DEFAULT_TERRAIN, seed: i * 7919 });
    }
    const ms = performance.now() - t0;

    console.log(`50 terrains (default) generated in ${ms.toFixed(2)}ms`);
    console.log(`Per terrain: ${(ms / 50).toFixed(3)}ms`);

    // Budget from arch spec: 50 planets should generate in < 500ms
    expect(ms).toBeLessThan(500);
  });

  it('should generate 50 terrains at 128×128 in under 5s', () => {
    const t0 = performance.now();
    for (let i = 0; i < 50; i++) {
      generateTerrain({ ...DEFAULT_TERRAIN, seed: i * 7919, size: 128 });
    }
    const ms = performance.now() - t0;

    console.log(`50 terrains (128×128) generated in ${ms.toFixed(2)}ms`);

    // Higher resolution takes longer
    expect(ms).toBeLessThan(5000);
  });

  it('should generate 50 terrains at 256×256 in under 30s', () => {
    const t0 = performance.now();
    for (let i = 0; i < 50; i++) {
      generateTerrain({ ...DEFAULT_TERRAIN, seed: i * 7919, size: 256 });
    }
    const ms = performance.now() - t0;

    console.log(`50 terrains (256×256) generated in ${ms.toFixed(2)}ms`);

    expect(ms).toBeLessThan(30000);
  });

  it('should measure terrain memory per grid', () => {
    const size = 256;
    const terrain = generateTerrain({ size, octaves: 4, erosion: 12 });

    const bytes = terrain.heights.byteLength;
    const mb = (bytes / 1024 / 1024).toFixed(2);

    console.log(`Terrain memory (${size}×${size}): ${bytes} bytes = ${mb} MB`);

    expect(bytes).toBe(size * size * 4);

    const total50 = bytes * 50;
    console.log(`50 terrains memory: ${(total50 / 1024 / 1024).toFixed(2)} MB`);
  });

  it('should measure pre-baking time for star catalog (100K stars)', () => {
    const numStars = 100_000;
    const seed = 42;

    let state = (seed * 1664525 + 1013904223) >>> 0;
    const r = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };

    const t0 = performance.now();
    const stars = [];
    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: r() * 100000,
        y: r() * 100000,
        z: r() * 100000,
        type: Math.floor(r() * 5),
        brightness: r() * 100,
      });
    }
    const ms = performance.now() - t0;

    console.log(`Star catalog (${numStars.toLocaleString()} stars): ${ms.toFixed(2)}ms`);
    console.log(`Per star: ${(ms / numStars * 1e6).toFixed(2)}μs`);
    console.log(`Memory: ${(numStars * 28 / 1024 / 1024).toFixed(2)} MB`);

    expect(ms).toBeLessThan(2000);
  });
});
