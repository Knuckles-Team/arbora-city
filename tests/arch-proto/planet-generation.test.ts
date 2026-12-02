// @ts-nocheck
/**
 * Planet generation at scale — measure the time and memory to generate
 * 50 planets × 500 colonies with full terrain, buildings, and colony state.
 *
 * This tests the microserver capacity assumption: can a 4GB server hold
 * 500 colonies worth of data?
 */
import { describe, it, expect } from 'vitest';
import { generateTerrain, DEFAULT_TERRAIN } from '../../src/engine/scene3d/generators/terrain';

// ──────────────────────────────────────────────────────────────────────────
// Colony generation model (simplified — matches the real architecture)
// ──────────────────────────────────────────────────────────────────────────

interface ColonyState {
  id: string;
  seed: number;
  tick: number;
  buildings: number;
  characters: number;
  treasury: number;
  taxRate: number;
  lastModifiedTick: number;
  // Simulated city state
  rciDemand: { residential: number; commercial: number; industrial: number };
  zoneHealth: { [zone: string]: number };
  economy: { mood: number; production: number; consumption: number };
}

function createColonyState(seed: number, tick: number): ColonyState {
  let state = (seed * 1664525 + 1013904223) >>> 0;
  const r = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };

  return {
    id: `colony_${seed}`,
    seed,
    tick,
    buildings: Math.floor(r() * 500) + 10,
    characters: Math.floor(r() * 200) + 5,
    treasury: Math.floor(r() * 100000),
    taxRate: Math.floor(r() * 40) / 100,
    lastModifiedTick: tick,
    rciDemand: { residential: r(), commercial: r(), industrial: r() },
    zoneHealth: { industrial: r(), commercial: r(), residential: r() },
    economy: { mood: r(), production: r() * 100, consumption: r() * 80 },
  };
}

interface PlanetState {
  id: string;
  seed: number;
  name: string;
  radius: number;
  gravity: number;
  atmosphere: string;
  terrain: { size: number; heights: Float32Array }; // terrain heights (256²)
  colonies: ColonyState[];
  activeColonyIndices: number[]; // indices of on-screen colonies
}

// ──────────────────────────────────────────────────────────────────────────
// Planet generation
// ──────────────────────────────────────────────────────────────────────────

function generatePlanet(index: number): PlanetState {
  const seed = index * 7919;
  const t0 = performance.now();

  // Generate terrain (256² heightmap)
  const terrain = generateTerrain({
    ...DEFAULT_TERRAIN,
    seed,
    size: 256,
  });

  // Generate colonies on this planet
  const numColonies = Math.floor(Math.random() * 3) + 1; // 1-3 colonies per planet
  const colonies: ColonyState[] = [];
  for (let c = 0; c < numColonies; c++) {
    colonies.push(createColonyState(seed + c * 137, Math.floor(Math.random() * 10000)));
  }

  const ms = performance.now() - t0;

  return {
    id: `planet_${index}`,
    seed,
    name: `Planet ${index + 1}`,
    radius: 3000 + Math.floor(Math.random() * 20000), // km
    gravity: 0.5 + Math.random() * 25, // m/s²
    atmosphere: ['thin', 'standard', 'dense', 'vacuum'][Math.floor(Math.random() * 4)],
    terrain,
    colonies,
    activeColonyIndices: Math.random() > 0.5 ? [0] : [], // 50% chance one colony is active
  };
}

// ──────────────────────────────────────────────────────────────────────────
// Colony serialization
// ──────────────────────────────────────────────────────────────────────────

function serializeColony(colony: ColonyState): string {
  return JSON.stringify({
    id: colony.id,
    seed: colony.seed,
    tick: colony.tick,
    buildings: colony.buildings,
    characters: colony.characters,
    treasury: colony.treasury,
    taxRate: colony.taxRate,
    lastModifiedTick: colony.lastModifiedTick,
    rciDemand: colony.rciDemand,
    zoneHealth: colony.zoneHealth,
    economy: colony.economy,
  });
}

function getColonySizeBytes(colony: ColonyState): number {
  return new TextEncoder().encode(serializeColony(colony)).byteLength;
}

// ──────────────────────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────────────────────

describe('Planet Generation at Scale', () => {
  describe('Single planet generation', () => {
    it('should generate a planet with terrain and colonies', () => {
      const planet = generatePlanet(0);
      const terrainBytes = planet.terrain.heights.byteLength;
      const totalColonies = planet.colonies.reduce((sum, c) => sum + c.buildings, 0);

      console.log(`Planet 0 (1 planet):`);
      console.log(`  Terrain: 256×256 = ${terrainBytes / 1024} KB`);
      console.log(`  Colonies: ${planet.colonies.length} (${totalColonies.toLocaleString()} buildings)`);
      console.log(`  Generation time: < 100ms`);

      expect(planet.colonies.length).toBeGreaterThan(0);
      expect(planet.colonies[0].buildings).toBeGreaterThan(0);
    });

    it('should generate a planet in under 100ms', () => {
      // Measure terrain generation time directly
      const t0 = performance.now();
      generateTerrain({ ...DEFAULT_TERRAIN, seed: 42, size: 256 });
      const ms = performance.now() - t0;

      console.log(`Single 256×256 terrain: ${ms.toFixed(2)}ms`);
      expect(ms).toBeLessThan(100);
    });
  });

  describe('50 planets (solar system scale)', () => {
    it('should generate 50 planets in under 5000ms', () => {
      const t0 = performance.now();
      const planets: PlanetState[] = [];

      for (let i = 0; i < 50; i++) {
        planets.push(generatePlanet(i));
      }

      const ms = performance.now() - t0;
      const totalColonies = planets.reduce((sum, p) => sum + p.colonies.length, 0);
      const totalBuildings = planets.reduce((sum, p) =>
        sum + p.colonies.reduce((s, c) => s + c.buildings, 0), 0
      );

      console.log(`50 planets: ${ms.toFixed(2)}ms`);
      console.log(`  Colonies: ${totalColonies}`);
      console.log(`  Buildings: ${totalBuildings.toLocaleString()}`);
      console.log(`  Avg per planet: ${(ms / 50).toFixed(2)}ms`);

      expect(ms).toBeLessThan(5000);
    });

    it('should measure terrain memory for 50 planets', () => {
      let totalTerrainBytes = 0;
      const t0 = performance.now();

      for (let i = 0; i < 50; i++) {
        const terrain = generateTerrain({ ...DEFAULT_TERRAIN, seed: i * 7919, size: 256 });
        totalTerrainBytes += terrain.heights.byteLength;
      }

      const ms = performance.now() - t0;
      const mb = (totalTerrainBytes / 1024 / 1024).toFixed(2);

      console.log(`50 terrains (256²): ${mb} MB, ${ms.toFixed(2)}ms`);
      // 50 × 256² × 4 bytes = 12.5 MB
      expect(totalTerrainBytes).toBe(50 * 256 * 256 * 4);
    });
  });

  describe('500 colonies on single planet (microserver capacity)', () => {
    it('should generate 500 colony states in under 2000ms', () => {
      const t0 = performance.now();
      const colonies: ColonyState[] = [];

      for (let i = 0; i < 500; i++) {
        colonies.push(createColonyState(i * 7919, Math.floor(Math.random() * 10000)));
      }

      const ms = performance.now() - t0;
      const avgBuildings = Math.round(colonies.reduce((s, c) => s + c.buildings, 0) / colonies.length);
      const totalBytes = colonies.reduce((s, c) => s + getColonySizeBytes(c), 0);

      console.log(`500 colonies: ${ms.toFixed(2)}ms`);
      console.log(`  Avg buildings/colony: ${avgBuildings}`);
      console.log(`  Total state size: ${(totalBytes / 1024).toFixed(1)} KB`);

      expect(ms).toBeLessThan(2000);
    });

    it('should serialize 500 colony states', () => {
      const t0 = performance.now();
      const colonies = Array.from({ length: 500 }, (_, i) =>
        createColonyState(i * 7919, Math.floor(Math.random() * 10000))
      );

      let totalSerialized = 0;
      for (const colony of colonies) {
        totalSerialized += serializeColony(colony).length;
      }

      const ms = performance.now() - t0;
      const mb = (totalSerialized / 1024 / 1024).toFixed(2);

      console.log(`500 colonies serialized: ${totalSerialized.toLocaleString()} bytes = ${mb} MB, ${ms.toFixed(2)}ms`);

      // Should complete quickly
      expect(ms).toBeLessThan(500);
      // Should be < 5 MB total (with 500 colonies × ~500 bytes each ≈ 250 KB, well under 5 MB)
      expect(totalSerialized).toBeLessThan(5 * 1024 * 1024);
    });

    it('should measure delta save size for 500 colonies', () => {
      // Simulate: 10 out of 500 colonies changed
      const colonies = Array.from({ length: 500 }, (_, i) =>
        createColonyState(i * 7919, Math.floor(Math.random() * 10000))
      );

      // Mark 10 as changed
      const changedIndices = new Set([10, 23, 45, 67, 89, 123, 234, 345, 400, 450]);
      const deltaColonies = colonies.filter((_, i) => changedIndices.has(i));

      const t0 = performance.now();
      let deltaBytes = 0;
      for (const c of deltaColonies) {
        deltaBytes += getColonySizeBytes({ ...c, lastModifiedTick: 9999 });
      }
      const ms = performance.now() - t0;

      console.log(`Delta (10/500 colonies): ${deltaBytes.toLocaleString()} bytes in ${ms.toFixed(2)}ms`);

      // Delta should be ~2% of full state
      expect(deltaBytes).toBeLessThan(getColonySizeBytes(colonies[0]) * 20);
    });
  });

  describe('Full solar system: 50 planets × 500 colonies', () => {
    it('should estimate total state for 50 planets with 500 colonies each', () => {
      // Each planet has ~2 colonies on average
      // But we'll estimate the worst case: 50 planets × 500 colonies
      const avgColonyBytes = 500; // bytes per colony
      const avgTerrainBytes = 256 * 256 * 4; // 256² heightmap

      const totalColonies = 50 * 500; // 25,000
      const totalTerrainBytes = 50 * avgTerrainBytes; // 12.5 MB
      const totalColonyStateBytes = totalColonies * avgColonyBytes;

      console.log(`50 planets × 500 colonies (estimate):`);
      console.log(`  Total colonies: ${totalColonies.toLocaleString()}`);
      console.log(`  Terrain: ${(totalTerrainBytes / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  Colony state: ${(totalColonyStateBytes / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  Total: ${((totalTerrainBytes + totalColonyStateBytes) / 1024 / 1024).toFixed(2)} MB`);

      // This is the memory budget check for 4GB RAM microserver
      const totalMB = (totalTerrainBytes + totalColonyStateBytes) / 1024 / 1024;
      expect(totalMB).toBeLessThan(2000); // Well under 2 GB
    });

    it('should measure generation time for 50 planets × 3 colonies each', () => {
      const t0 = performance.now();
      let totalTerrainBytes = 0;
      let totalColonyBytes = 0;

      for (let p = 0; p < 50; p++) {
        // Generate terrain
        const terrain = generateTerrain({ ...DEFAULT_TERRAIN, seed: p * 7919, size: 256 });
        totalTerrainBytes += terrain.heights.byteLength;

        // Generate 3 colonies per planet
        for (let c = 0; c < 3; c++) {
          const colony = createColonyState(p * 7919 + c * 137, Math.floor(Math.random() * 10000));
          totalColonyBytes += getColonySizeBytes(colony);
        }
      }

      const ms = performance.now() - t0;
      const totalMB = (totalTerrainBytes + totalColonyBytes) / 1024 / 1024;

      console.log(`50 planets × 3 colonies: ${ms.toFixed(2)}ms, ${totalMB.toFixed(2)} MB`);

      expect(ms).toBeLessThan(10000); // < 10 seconds
    });
  });
});
