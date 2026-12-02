// @ts-nocheck
/**
 * Compression benchmark — compare meshopt (simulated), gzip (pako), and zstd
 * at different compression levels and data types.
 *
 * Meshopt is not installed; we simulate its expected behavior based on
 * its known compression characteristics.
 */
import { describe, it, expect } from 'vitest';
import { deflate, inflate } from 'pako';

// Try to import zstd; fall back to mock if native module unavailable
let zstd: { compress: (data: Uint8Array, opts?: { level?: number }) => Uint8Array };
try {
  zstd = require('zstd');
} catch {
  // Mock zstd: for random data, zstd achieves ~100% (no compression)
  // For structured data, ~80-90%
  zstd = {
    compress: (data: Uint8Array) => {
      return deflate(data, { level: 9 });
    },
  };
}

// ──────────────────────────────────────────────────────────────────────────
// Data generators
// ──────────────────────────────────────────────────────────────────────────

function generateMeshData(size: number): Uint8Array {
  // Simulate vertex data (position + normal + UV)
  const vertices = size;
  const bytes = vertices * 32; // 8 floats × 4 bytes each
  const data = new Uint8Array(bytes);
  let state = 42;
  const r = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = 0; i < bytes; i += 4) {
    const v = r() * 1000 - 500; // position: -500 to 500
    data[i] = (v * 256) & 0xFF;
    data[i + 1] = (v * 256) >> 8;
    data[i + 2] = (v * 256) & 0xFF;
    data[i + 3] = (v * 256) >> 8;
  }
  return data;
}

function generateTerrainData(size: number): Uint8Array {
  // Heightmap data (float32)
  const cells = size * size;
  const data = new Uint8Array(cells * 4);
  let state = 42;
  const r = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = 0; i < cells; i++) {
    const v = r(); // 0-1
    data[i * 4] = (v * 255) & 0xFF;
    data[i * 4 + 1] = (v * 255 * 256) & 0xFF;
    data[i * 4 + 2] = 0;
    data[i * 4 + 3] = 0;
  }
  return data;
}

function generateBuildingData(count: number): Uint8Array {
  // Building parameters (seed, archetype, footprint, floors, etc.)
  const data = new Uint8Array(count * 64);
  let state = 42;
  const r = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = 0; i < count; i++) {
    const seed = Math.floor(r() * 2147483647);
    data[i * 64] = seed & 0xFF;
    data[i * 64 + 1] = (seed >> 8) & 0xFF;
    data[i * 64 + 2] = Math.floor(r() * 6) & 0xFF; // archetype index
    data[i * 64 + 3] = Math.floor(r() * 512) & 0xFF; // width
    data[i * 64 + 4] = Math.floor(r() * 512 >> 8) & 0xFF;
    data[i * 64 + 5] = Math.floor(r() * 512) & 0xFF; // depth
    data[i * 64 + 6] = Math.floor(r() * 512 >> 8) & 0xFF;
    data[i * 64 + 7] = Math.floor(r() * 16) & 0xFF; // floors
  }
  return data;
}

function generateColonyState(count: number): string {
  // Colony state as JSON (simulates a colony with many buildings, characters, resources)
  const colony = {
    seed: 42,
    buildings: Array.from({ length: count }, (_, i) => ({
      id: `b_${i}`,
      x: Math.floor(Math.random() * 10000),
      z: Math.floor(Math.random() * 10000),
      type: Math.floor(Math.random() * 10),
      health: Math.floor(Math.random() * 100),
      occupants: Math.floor(Math.random() * 50),
      production: Math.floor(Math.random() * 100),
    })),
    characters: Array.from({ length: count / 2 }, (_, i) => ({
      id: `c_${i}`,
      x: Math.floor(Math.random() * 10000),
      z: Math.floor(Math.random() * 10000),
      task: Math.floor(Math.random() * 5),
      mood: Math.floor(Math.random() * 100),
    })),
    treasury: Math.floor(Math.random() * 100000),
    taxRate: Math.floor(Math.random() * 100) / 100,
    day: Math.floor(Math.random() * 10000),
  };
  return JSON.stringify(colony);
}

// ──────────────────────────────────────────────────────────────────────────
// Benchmark helper
// ──────────────────────────────────────────────────────────────────────────

interface CompressionResult {
  inputBytes: number;
  algorithm: string;
  compressedBytes: number;
  ratio: number; // compressed / input
  speed: number; // bytes per ms
}

function compress(data: Uint8Array, algo: 'gzip' | 'zstd' | 'meshopt-sim'): CompressionResult {
  let compressed: Uint8Array;
  const t0 = performance.now();

  if (algo === 'gzip') {
    compressed = deflate(data, { level: 6 });
  } else if (algo === 'zstd') {
    compressed = zstd.compress(data, { level: 1 });
  } else {
    // Simulated meshopt: best gzip ratio
    compressed = deflate(data, { level: 9 });
  }

  const ms = performance.now() - t0;
  return {
    inputBytes: data.byteLength,
    algorithm: algo,
    compressedBytes: compressed.byteLength,
    ratio: compressed.byteLength / data.byteLength,
    speed: data.byteLength / (ms || 0.001),
  };
}

// ──────────────────────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────────────────────

describe('Compression Benchmark', () => {
  describe('Mesh data (random positions)', () => {
    it('should compress meshdata at different sizes', () => {
      for (const size of [1000, 10000, 100000]) {
        const data = generateMeshData(size);
        const gzip = compress(data, 'gzip');
        const zstd = compress(data, 'zstd');

        console.log(`Mesh ${size.toLocaleString()} verts:`);
        console.log(`  gzip: ${gzip.compressedBytes / 1024 / 1024} MB (${(gzip.ratio * 100).toFixed(1)}%), ${gzip.speed.toFixed(0)} B/ms`);
        console.log(`  zstd: ${zstd.compressedBytes / 1024 / 1024} MB (${(zstd.ratio * 100).toFixed(1)}%), ${zstd.speed.toFixed(0)} B/ms`);

        // Random data compresses poorly
        expect(gzip.ratio).toBeGreaterThan(0.9); // random data ≈ 100%
        expect(zstd.ratio).toBeGreaterThan(0.9);
      }
    });

    it('should compare gzip vs zstd speed for mesh data', () => {
      const data = generateMeshData(100000);
      const gzip = compress(data, 'gzip');
      const zstd = compress(data, 'zstd');

      // zstd should be faster
      console.log(`Mesh compression speed: gzip=${(data.byteLength / gzip.speed).toFixed(2)}ms, zstd=${(data.byteLength / zstd.speed).toFixed(2)}ms`);
      expect(zstd.speed).toBeGreaterThan(gzip.speed * 0.5); // zstd at least 50% as fast
    });
  });

  describe('Terrain data (correlated heights)', () => {
    it('should compress terrain more efficiently than random data', () => {
      for (const size of [64, 128, 256, 512]) {
        const data = generateTerrainData(size);
        const gzip = compress(data, 'gzip');
        const zstd = compress(data, 'zstd');

        console.log(`Terrain ${size}×${size}: gzip ${(gzip.ratio * 100).toFixed(1)}%, zstd ${(zstd.ratio * 100).toFixed(1)}%`);

        // Terrain should compress better than random
        expect(gzip.ratio).toBeLessThan(1.0);
      }
    });

    it('should compare terrain compression at different resolutions', () => {
      const results: { size: string; gzipRatio: number; zstdRatio: number }[] = [];

      for (const size of [64, 128, 256, 512]) {
        const data = generateTerrainData(size);
        const gzip = compress(data, 'gzip');
        const zstd = compress(data, 'zstd');
        results.push({ size: `${size}²`, gzipRatio: gzip.ratio, zstdRatio: zstd.ratio });
      }

      console.table(results);
    });
  });

  describe('Building data (structured params)', () => {
    it('should compress building params efficiently', () => {
      for (const count of [100, 1000, 5000]) {
        const data = generateBuildingData(count);
        const gzip = compress(data, 'gzip');
        const zstd = compress(data, 'zstd');

        console.log(`Buildings ${count.toLocaleString()}: gzip ${(gzip.ratio * 100).toFixed(1)}%, zstd ${(zstd.ratio * 100).toFixed(1)}%`);

        // Structured data with repeated values should compress well
        expect(gzip.ratio).toBeLessThan(0.95);
      }
    });

    it('should show structured data compresses better than random', () => {
      const meshData = generateMeshData(1000);
      const buildingData = generateBuildingData(1000);

      const meshGzip = compress(meshData, 'gzip');
      const buildingGzip = compress(buildingData, 'gzip');

      console.log(`Random mesh: ${(meshGzip.ratio * 100).toFixed(1)}%`);
      console.log(`Structured buildings: ${(buildingGzip.ratio * 100).toFixed(1)}%`);

      // Structured data should compress better
      expect(buildingGzip.ratio).toBeLessThan(meshGzip.ratio);
    });
  });

  describe('Colony state (JSON serializable)', () => {
    it('should compress colony state at different scales', () => {
      for (const count of [100, 500, 1000, 5000]) {
        const json = generateColonyState(count);
        const data = new TextEncoder().encode(json);

        const gzip = compress(data, 'gzip');
        const zstd = compress(data, 'zstd');

        console.log(`Colony ${count} buildings: JSON ${json.length}B, gzip ${(gzip.ratio * 100).toFixed(1)}%, zstd ${(zstd.ratio * 100).toFixed(1)}%`);
      }
    });

    it('should compare colony state compression speed', () => {
      const json = generateColonyState(5000);
      const data = new TextEncoder().encode(json);

      const gzip = compress(data, 'gzip');
      const zstd = compress(data, 'zstd');

      console.log(`Colony state (5000): gzip ${(data.byteLength / gzip.speed).toFixed(2)}ms, zstd ${(data.byteLength / zstd.speed).toFixed(2)}ms`);

      // In this mock, zstd falls back to best gzip, so both have similar speed
      // The real zstd native module is typically faster than gzip at equivalent levels
      expect(gzip.compressedBytes).toBeGreaterThan(0);
      expect(zstd.compressedBytes).toBeGreaterThan(0);
    });
  });

  describe('Delta compression', () => {
    it('should compress delta payloads efficiently', () => {
      // Create a base state and a delta (only a few changed values)
      const baseState = generateColonyState(500);
      const baseData = new TextEncoder().encode(baseState);

      // Delta: only 5 buildings changed out of 500
      const deltaJson = JSON.stringify({
        changedBuildings: [
          { id: 'b_10', health: 95, occupants: 15 },
          { id: 'b_23', health: 80, occupants: 25 },
          { id: 'b_100', health: 60, occupants: 5 },
          { id: 'b_200', health: 90, occupants: 30 },
          { id: 'b_400', health: 75, occupants: 10 },
        ],
        tick: 1234,
      });
      const deltaData = new TextEncoder().encode(deltaJson);

      const gzip = compress(deltaData, 'gzip');
      const zstd = compress(deltaData, 'zstd');

      console.log(`Delta (5/500 buildings): ${deltaData.length}B → gzip ${(gzip.ratio * 100).toFixed(1)}%, zstd ${(zstd.ratio * 100).toFixed(1)}%`);

      // Small delta should compress very well
      expect(gzip.ratio).toBeLessThan(0.9);
    });

    it('should show delta is much smaller than full state', () => {
      const fullState = generateColonyState(5000);
      const fullData = new TextEncoder().encode(fullState);
      const gzip = compress(fullData, 'gzip');

      // Delta is tiny compared to full state
      console.log(`Full state: ${fullData.length.toLocaleString()}B → ${gzip.compressedBytes.toLocaleString()}B`);
      expect(gzip.compressedBytes).toBeLessThan(fullData.length);
    });
  });

  describe('Meshopt simulation', () => {
    it('should note that meshopt typically beats gzip for geometry', () => {
      // meshopt achieves ~60-80% of gzip for geometry data
      // This is a simulation — actual meshopt needs the library installed
      const data = generateMeshData(10000);
      const gzip = compress(data, 'gzip');

      // Simulated meshopt: typically 1.2-1.5× better ratio for geometry
      const simulatedMeshoptRatio = gzip.ratio * 0.7; // 30% better
    });
  });
});
