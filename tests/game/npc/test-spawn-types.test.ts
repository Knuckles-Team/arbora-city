// GAME-NPC-SPAWN-TYPES-R001
// GAME-NPC-SPAWN-TYPES-R002
// GAME-NPC-SPAWN-TYPES-R003
// GAME-NPC-SPAWN-TYPES-R004

import { describe, it, expect } from 'vitest';
import { defineSpawnDefinition, addSpawnPoint, getSpawnDefinition, removeSpawnDefinition } from '../../../src/game/npc/npc/spawn-types/define.js';
import { assignSpawnType, getSpawnAssignment, getAllSpawnAssignments } from '../../../src/game/npc/npc/spawn-types/assign.js';
import { SpawnRateLimiter } from '../../../src/game/npc/npc/spawn-types/rate.js';
import { SpawnPointSelector } from '../../../src/game/npc/npc/spawn-types/select.js';

describe('GAME-NPC-SPAWN-TYPES — Spawn point definition (R001)', () => {
  it('should define a spawn definition and return it', () => {
    const def = defineSpawnDefinition('test-1', { maxSpawned: 10, spawnRadius: 20 });
    expect(def.maxSpawned).toBe(10);
    expect(def.spawnRadius).toBe(20);
    expect(def.points).toEqual([]);

    const retrieved = getSpawnDefinition('test-1');
    expect(retrieved).toBeDefined();
    expect(retrieved?.maxSpawned).toBe(10);
  });

  it('should throw on duplicate definition', () => {
    defineSpawnDefinition('dup-test', { maxSpawned: 5, spawnRadius: 10 });
    expect(() => defineSpawnDefinition('dup-test', { maxSpawned: 5, spawnRadius: 10 })).toThrow('already exists');
  });

  it('should remove a spawn definition', () => {
    defineSpawnDefinition('to-remove', { maxSpawned: 3, spawnRadius: 5 });
    expect(removeSpawnDefinition('to-remove')).toBe(true);
    expect(getSpawnDefinition('to-remove')).toBeUndefined();
  });
});

describe('GAME-NPC-SPAWN-TYPES-R002 — Spawn type assignment', () => {
  beforeAll(() => {
    defineSpawnDefinition('assign-test', { maxSpawned: 10, spawnRadius: 20 });
  });

  it('should assign a spawn type to a point', () => {
    const def = getSpawnDefinition('assign-test');
    expect(def).toBeDefined();
    addSpawnPoint('assign-test', { id: 'pt-1', position: { x: 10, y: 20, z: 0 }, type: 'random', enabled: true, reserved: false });
    const point = def!.points[0];
    assignSpawnType(point, 'static');
    const assignment = getSpawnAssignment(point.id);
    expect(assignment).toBeDefined();
    expect(assignment?.spawnType).toBe('static');
  });

  it('should reject invalid spawn types', () => {
    defineSpawnDefinition('invalid-test', { maxSpawned: 5, spawnRadius: 10 });
    addSpawnPoint('invalid-test', { id: 'pt-inv', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    const def = getSpawnDefinition('invalid-test');
    expect(() => assignSpawnType(def!.points[0], 'invalid_type')).toThrow('Invalid spawn type');
  });

  it('should return all assignments', () => {
    const assignments = getAllSpawnAssignments();
    // We added one assignment above; check structure
    if (assignments.length > 0) {
      expect(assignments[0].assignedAt).toBeDefined();
      expect(assignments[0].spawnType).toBeDefined();
    }
  });
});

describe('GAME-NPC-SPAWN-TYPES-R003 — Spawn rate limiting', () => {
  it('should allow spawning when under rate limit', () => {
    const limiter = new SpawnRateLimiter();
    limiter.register('test-zone', { maxPerSecond: 10, burstLimit: 5, cooldownMs: 100 });
    const now = Date.now();
    for (let i = 0; i < 5; i++) {
      expect(limiter.allowSpawn('test-zone', now + i * 200)).toBe(true);
    }
  });

  it('should reject spawning when over rate limit', () => {
    const limiter = new SpawnRateLimiter();
    limiter.register('test-zone', { maxPerSecond: 3, burstLimit: 3, cooldownMs: 0 });
    const now = Date.now();
    for (let i = 0; i < 3; i++) {
      limiter.allowSpawn('test-zone', now);
    }
    expect(limiter.allowSpawn('test-zone', now)).toBe(false);
  });

  it('should respect cooldown', () => {
    const limiter = new SpawnRateLimiter();
    limiter.register('test-zone', { maxPerSecond: 1, burstLimit: 1, cooldownMs: 500 });
    const now = Date.now();
    expect(limiter.allowSpawn('test-zone', now)).toBe(true);
    expect(limiter.allowSpawn('test-zone', now + 200)).toBe(false);
    expect(limiter.allowSpawn('test-zone', now + 600)).toBe(true);
  });
});

describe('GAME-NPC-SPAWN-TYPES-R004 — Spawn point selection', () => {
  it('should select a random spawn point', () => {
    defineSpawnDefinition('select-test', { maxSpawned: 10, spawnRadius: 30 });
    addSpawnPoint('select-test', { id: 's1', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('select-test', { id: 's2', position: { x: 10, y: 10, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('select-test', { id: 's3', position: { x: 20, y: 20, z: 0 }, type: 'random', enabled: true, reserved: false });
    const def = getSpawnDefinition('select-test');
    const selector = new SpawnPointSelector();
    const result = selector.select(def!, { origin: { x: 0, y: 0, z: 0 }, radius: 100 });
    expect(result).toBeDefined();
    expect(['s1', 's2', 's3']).toContain(result?.id);
  });

  it('should filter by preferred type', () => {
    defineSpawnDefinition('type-test', { maxSpawned: 10, spawnRadius: 30 });
    addSpawnPoint('type-test', { id: 't1', position: { x: 0, y: 0, z: 0 }, type: 'static', enabled: true, reserved: false });
    addSpawnPoint('type-test', { id: 't2', position: { x: 10, y: 10, z: 0 }, type: 'static', enabled: true, reserved: false });
    const def = getSpawnDefinition('type-test');
    const selector = new SpawnPointSelector();
    const result = selector.select(def!, { origin: { x: 0, y: 0, z: 0 }, radius: 100, preferredType: 'static' });
    expect(result).toBeDefined();
    expect(result?.type).toBe('static');
  });

  it('should filter by radius', () => {
    defineSpawnDefinition('radius-test', { maxSpawned: 10, spawnRadius: 30 });
    addSpawnPoint('radius-test', { id: 'r1', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('radius-test', { id: 'r2', position: { x: 100, y: 100, z: 0 }, type: 'random', enabled: true, reserved: false });
    const def = getSpawnDefinition('radius-test');
    const selector = new SpawnPointSelector();
    const result = selector.select(def!, { origin: { x: 0, y: 0, z: 0 }, radius: 10 });
    expect(result).toBeDefined();
    expect(result?.id).toBe('r1');
  });

  it('should select best (closest) point', () => {
    defineSpawnDefinition('best-test', { maxSpawned: 10, spawnRadius: 30 });
    addSpawnPoint('best-test', { id: 'b1', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('best-test', { id: 'b2', position: { x: 50, y: 50, z: 0 }, type: 'random', enabled: true, reserved: false });
    const def = getSpawnDefinition('best-test');
    const selector = new SpawnPointSelector();
    const result = selector.selectBest(def!, { origin: { x: 0, y: 0, z: 0 }, radius: 100 });
    expect(result?.id).toBe('b1');
  });
});
