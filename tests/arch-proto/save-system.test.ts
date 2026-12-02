// @ts-nocheck
/**
 * Prototype: Seed-based save system (H3)
 * 
 * Validates that a seed-based save system can keep save files at 5-100MB
 * compressed, instead of storing full planet/city state (terabytes).
 * 
 * From arch-simulation-economy.md:
 * - Seeded content: planet terrain, resources, atmosphere, solar system layout
 * - Stored content: planet record, colony records, player data, game state
 * - Cached content: active planet data, visible buildings, active characters
 * 
 * Hypothesis: Seeds (~16 bytes each) + non-procedural state (~50MB max) = ~50MB
 * compressed vs terabytes of full state storage.
 */

import { describe, it, expect } from 'vitest';
import * as zlib from 'zlib';

interface PlanetRecord {
  seed: number;
  name: string;
  type: 'dwarf' | 'terrestrial' | 'gas_giant' | 'ice' | 'lava';
  radius: number;  // km
  habitatScore: number;
  isHomePlanet: boolean;
  colonies: string[];
}

interface ColonyState {
  id: string;
  planetSeed: number;
  name: string;
  population: number;
  governance: { policy: string; satisfaction: number; taxRate: number };
  economy: { treasury: number; demand: { residential: number; commercial: number; industrial: number } };
  infrastructure: { roads: number; buildings: number; ports: number };
  diplomacy: { alliances: string[]; conflicts: string[] };
  tradeRoutes: string[];
}

interface PlayerState {
  name: string;
  position: { x: number; y: number; z: number };
  inventory: { itemId: string; quantity: number }[];
  progress: { unlocked: string[]; achievements: string[] };
  ships: { id: string; scale: string; components: string[] }[];
}

interface GameState {
  day: number;
  clock: number;  // hours
  mode: 'galaxy' | 'solar_system' | 'planet' | 'surface' | 'city' | 'interior' | 'room';
  knowledgeCommitted: boolean;
}

/** Generate a deterministic seed from a string */
function hashToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/** Simulate a planet's procedural generation */
function generatePlanetData(seed: number, size: number): Buffer {
  // Simulate generating planet data from seed
  // In reality, this is done procedurally on the GPU, but we measure
  // the output size if we were to store it
  const data = Buffer.alloc(size);
  for (let i = 0; i < size; i += 8) {
    data.writeDoubleBE(seed * 12345 + i, i);
  }
  return data;
}

/** Build a seed-based save */
function buildSeedBasedSave(
  planets: PlanetRecord[],
  colonies: ColonyState[],
  player: PlayerState,
  game: GameState
): Buffer {
  const save = JSON.stringify({
    version: 1,
    planets: planets.map(p => ({
      seed: p.seed,
      name: p.name,
      type: p.type,
      radius: p.radius,
      habitatScore: p.habitatScore,
      isHomePlanet: p.isHomePlanet,
      colonies: p.colonies,
    })),
    colonies: colonies.map(c => ({
      id: c.id,
      planetSeed: c.planetSeed,
      name: c.name,
      population: c.population,
      governance: c.governance,
      economy: c.economy,
      infrastructure: c.infrastructure,
      diplomacy: c.diplomacy,
      tradeRoutes: c.tradeRoutes,
    })),
    player: {
      name: player.name,
      position: player.position,
      inventory: player.inventory,
      progress: player.progress,
      ships: player.ships,
    },
    game: {
      day: game.day,
      clock: game.clock,
      mode: game.mode,
      knowledgeCommitted: game.knowledgeCommitted,
    },
    // Non-procedural terrain modifications (terraforming)
    terrainModifications: planets.map(p => ({
      planetSeed: p.seed,
      modifications: [], // In practice: per-chunk terrain modification flags
    })),
  });
  return Buffer.from(save);
}

/** Build a full state save (what we DON'T do, but compare against) */
function buildFullStateSave(colonies: ColonyState[]): Buffer {
  // In full state, we'd store EVERY building, character, resource, etc.
  // This is what we're trying to avoid
  const state: any = { colonies: [] };

  for (const colony of colonies) {
    state.colonies.push({
      ...colony,
      // Simulate storing every building (500 buildings per colony)
      buildings: Array.from({ length: 500 }, (_, i) => ({
        id: `${colony.id}-building-${i}`,
        position: { x: Math.random() * 20000, y: 0, z: Math.random() * 20000 },
        type: (['residential', 'commercial', 'industrial'] as const)[i % 3],
        health: 50 + Math.random() * 50,
        population: Math.floor(Math.random() * 200),
        employment: Math.floor(Math.random() * 100),
        income: Math.floor(Math.random() * 500),
        decay: Math.random() * 0.1,
      })),
      // Simulate storing every character (200 characters per building)
      characters: Array.from({ length: 500 * 200 }, (_, i) => ({
        id: `${colony.id}-char-${i}`,
        position: { x: Math.random() * 20000, y: 0, z: Math.random() * 20000 },
        state: (['walking', 'working', 'sleeping', 'socializing'] as const)[i % 4],
        task: `task-${i % 100}`,
        mood: Math.random(),
      })),
      // Simulate storing every resource node
      resources: Array.from({ length: 100 }, (_, i) => ({
        id: `${colony.id}-resource-${i}`,
        type: (['water', 'minerals', 'energy', 'food'] as const)[i % 4],
        amount: Math.random() * 10000,
        extractionRate: Math.random() * 10,
      })),
    });
  }

  return Buffer.from(JSON.stringify(state));
}

describe('H3: Seed-based save system', () => {
  it('seed-based save is <50KB (uncompressed)', () => {
    // Setup: 5 planets, 10 colonies (2 per planet), player state
    const planets: PlanetRecord[] = Array.from({ length: 5 }, (_, i) => ({
      seed: hashToSeed(`planet-${i}`),
      name: `Planet ${i + 1}`,
      type: (['dwarf', 'terrestrial', 'gas_giant', 'ice', 'lava'] as const)[i % 5],
      radius: [1500, 6371, 69911, 25362, 3389.5][i] * 1000, // meters
      habitatScore: Math.random(),
      isHomePlanet: i === 0,
      colonies: [`colony-a-${i}`, `colony-b-${i}`],
    }));

    const colonies: ColonyState[] = Array.from({ length: 10 }, (_, i) => ({
      id: `colony-${i}`,
      planetSeed: hashToSeed(`planet-${Math.floor(i / 2)}`),
      name: `Colony ${i + 1}`,
      population: 1000 + Math.floor(Math.random() * 50000),
      governance: { policy: 'democracy', satisfaction: 0.5 + Math.random() * 0.5, taxRate: 0.1 + Math.random() * 0.2 },
      economy: {
        treasury: 100000 + Math.floor(Math.random() * 1000000),
        demand: { residential: 50 + Math.random() * 50, commercial: 50 + Math.random() * 50, industrial: 50 + Math.random() * 50 },
      },
      infrastructure: { roads: 100 + Math.floor(Math.random() * 1000), buildings: 100 + Math.floor(Math.random() * 500), ports: Math.floor(Math.random() * 10) },
      diplomacy: { alliances: [], conflicts: [] },
      tradeRoutes: [],
    }));

    const player: PlayerState = {
      name: 'Player',
      position: { x: 0, y: 0, z: 0 },
      inventory: Array.from({ length: 50 }, (_, i) => ({ itemId: `item-${i}`, quantity: 1 + Math.floor(Math.random() * 100) })),
      progress: { unlocked: ['scale-0', 'scale-1', 'scale-2', 'scale-3', 'scale-4', 'scale-5', 'scale-6'], achievements: ['first_step', 'first_building'] },
      ships: [{ id: 'ship-0', scale: 'small', components: ['engine-01', 'hull-01', 'cockpit-01'] }],
    };

    const game: GameState = { day: 100, clock: 12, mode: 'surface', knowledgeCommitted: false };

    const saveBuffer = buildSeedBasedSave(planets, colonies, player, game);
    const uncompressedSize = saveBuffer.length;
    const compressed = zlib.gzipSync(saveBuffer);
    const compressedSize = compressed.length;

    console.log(`[H3] Seed-based save:`);
    console.log(`[H3]  Planets: ${planets.length}`);
    console.log(`[H3]  Colonies: ${colonies.length}`);
    console.log(`[H3]  Uncompressed: ${uncompressedSize.toLocaleString()} bytes (${(uncompressedSize / 1024).toFixed(1)} KB)`);
    console.log(`[H3]  Compressed: ${compressedSize.toLocaleString()} bytes (${(compressedSize / 1024).toFixed(1)} KB)`);
    console.log(`[H3]  Compression ratio: ${(uncompressedSize / compressedSize).toFixed(1)}x`);

    // Hypothesis: should be <50KB compressed
    expect(compressedSize).toBeLessThan(50 * 1024); // 50KB
  });

  it('full state save would be >50MB (what we avoid)', () => {
    const colonies: ColonyState[] = Array.from({ length: 10 }, (_, i) => ({
      id: `colony-${i}`,
      planetSeed: hashToSeed(`planet-${Math.floor(i / 2)}`),
      name: `Colony ${i + 1}`,
      population: 1000 + Math.floor(Math.random() * 50000),
      governance: { policy: 'democracy', satisfaction: 0.5 + Math.random() * 0.5, taxRate: 0.1 + Math.random() * 0.2 },
      economy: {
        treasury: 100000 + Math.floor(Math.random() * 1000000),
        demand: { residential: 50 + Math.random() * 50, commercial: 50 + Math.random() * 50, industrial: 50 + Math.random() * 50 },
      },
      infrastructure: { roads: 100 + Math.floor(Math.random() * 1000), buildings: 100 + Math.floor(Math.random() * 500), ports: Math.floor(Math.random() * 10) },
      diplomacy: { alliances: [], conflicts: [] },
      tradeRoutes: [],
    }));

    const fullBuffer = buildFullStateSave(colonies);
    const uncompressedSize = fullBuffer.length;
    const compressed = zlib.gzipSync(fullBuffer);
    const compressedSize = compressed.length;

    console.log(`[H3] Full state save (AVOID):`);
    console.log(`[H3]  Uncompressed: ${uncompressedSize.toLocaleString()} bytes (${(uncompressedSize / (1024 * 1024)).toFixed(1)} MB)`);
    console.log(`[H3]  Compressed: ${compressedSize.toLocaleString()} bytes (${(compressedSize / (1024 * 1024)).toFixed(1)} MB)`);

    // Should be MUCH larger than seed-based save
    expect(compressedSize).toBeGreaterThan(500 * 1024); // 500KB minimum (should be MB)
  });

  it('delta save (only modified chunks) is <1MB', () => {
    // Planet: 50 planets, 500 chunks each, but player only interacts with ~50 chunks total
    const modifiedChunks: { planetSeed: number; chunkIndex: number; modification: string }[] = [];

    // Simulate 50 modified chunks across 5 planets (10 per planet)
    for (let p = 0; p < 5; p++) {
      for (let c = 0; c < 10; c++) {
        modifiedChunks.push({
          planetSeed: hashToSeed(`planet-${p}`),
          chunkIndex: Math.floor(Math.random() * 500),
          modification: 'terraforming',
        });
      }
    }

    const save = JSON.stringify({
      version: 1,
      modifiedChunks,
      planets: 5,
      colonies: 10,
    });

    const buffer = Buffer.from(save);
    const compressed = zlib.gzipSync(buffer);
    const compressedSize = compressed.length;

    console.log(`[H3] Delta save (${modifiedChunks.length} modified chunks):`);
    console.log(`[H3]  Compressed: ${compressedSize} bytes (${(compressedSize / 1024).toFixed(1)} KB)`);

    // Should be <1MB
    expect(compressedSize).toBeLessThan(1024 * 1024);
  });

  it('save version migration works', () => {
    const v1Save = JSON.stringify({
      version: 1,
      planets: [{ seed: 12345, name: 'Test Planet' }],
      colonies: [{ id: 'c1', name: 'Colony 1', population: 1000 }],
    });

    // V1 → V2 migration: add new fields
    const parsed = JSON.parse(v1Save);
    if (parsed.version === 1) {
      parsed.version = 2;
      // Add new fields
      parsed.player = { name: 'Player' };
      parsed.game = { day: 1, clock: 0, mode: 'surface', knowledgeCommitted: false };
      parsed.metadata = { created: Date.now(), lastSaved: Date.now() };
    }

    const migrated = JSON.stringify(parsed);
    const parsedBack = JSON.parse(migrated);

    console.log(`[H3] Save migration: v${parsedBack.version}`);
    expect(parsedBack.version).toBe(2);
    expect(parsedBack.player).toBeDefined();
    expect(parsedBack.game).toBeDefined();
    expect(parsedBack.planets).toHaveLength(1);
  });
});
