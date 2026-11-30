// GAME-NPC-SPAWN-TYPES-R003 / R004 — Spawn rate limiter and point selector
import { describe, it, expect, afterEach } from 'vitest';
import { SpawnRateLimiter } from '../../src/npc/spawn-types/rate';
import { defineSpawnDefinition, addSpawnPoint } from '../../src/npc/spawn-types/define';
import { SpawnPointSelector } from '../../src/npc/spawn-types/select';
import type { SelectionContext } from '../../src/npc/spawn-types/select';
import { clearAllSpawnDefinitions } from '../../src/npc/spawn-types/define';

describe('GAME-NPC-SPAWN-TYPES-R003 — Spawn rate limiter', () => {
  afterEach(() => {
    clearAllSpawnDefinitions();
  });

  it('should register and allow spawn', () => {
    const limiter = new SpawnRateLimiter();

    limiter.register('spawner-1', {
      maxPerSecond: 5,
      burstLimit: 3,
      cooldownMs: 100,
    });

    const now = Date.now();
    expect(limiter.allowSpawn('spawner-1', now)).toBe(true);
    expect(limiter.allowSpawn('spawner-1', now + 200)).toBe(true);
  });

  it('should reject spawn during cooldown', () => {
    const limiter = new SpawnRateLimiter();

    limiter.register('spawner-cd', {
      maxPerSecond: 5,
      burstLimit: 10,
      cooldownMs: 500,
    });

    const now = Date.now();
    limiter.allowSpawn('spawner-cd', now);
    expect(limiter.allowSpawn('spawner-cd', now + 100)).toBe(false);
  });

  it('should enforce burst limit', () => {
    const limiter = new SpawnRateLimiter();

    limiter.register('spawner-burst', {
      maxPerSecond: 100,
      burstLimit: 2,
      cooldownMs: 0,
    });

    const now = Date.now();
    expect(limiter.allowSpawn('spawner-burst', now)).toBe(true);
    expect(limiter.allowSpawn('spawner-burst', now)).toBe(true);
    expect(limiter.allowSpawn('spawner-burst', now)).toBe(false); // burst exceeded
  });

  it('should enforce max per second', () => {
    const limiter = new SpawnRateLimiter();

    limiter.register('spawner-mps', {
      maxPerSecond: 2,
      burstLimit: 10,
      cooldownMs: 0,
    });

    const now = Date.now();
    limiter.allowSpawn('spawner-mps', now);
    limiter.allowSpawn('spawner-mps', now);
    expect(limiter.allowSpawn('spawner-mps', now + 500)).toBe(false); // exceeded
  });

  it('should tick and reset the counter', () => {
    const limiter = new SpawnRateLimiter();

    limiter.register('spawner-tick', {
      maxPerSecond: 1,
      burstLimit: 10,
      cooldownMs: 0,
    });

    const now = Date.now();
    limiter.allowSpawn('spawner-tick', now);
    limiter.tick('spawner-tick', now + 2000);
    // After tick, counter should be reset
    expect(limiter.allowSpawn('spawner-tick', now + 2000)).toBe(true);
  });

  it('should reset a spawner', () => {
    const limiter = new SpawnRateLimiter();

    limiter.register('spawner-rst', {
      maxPerSecond: 1,
      burstLimit: 10,
      cooldownMs: 0,
    });

    const now = Date.now();
    limiter.allowSpawn('spawner-rst', now);
    limiter.reset('spawner-rst');
    expect(limiter.allowSpawn('spawner-rst', now)).toBe(true);
  });

  it('should return false for unknown spawner', () => {
    const limiter = new SpawnRateLimiter();

    expect(limiter.allowSpawn('unknown')).toBe(false);
  });
});

describe('GAME-NPC-SPAWN-TYPES-R004 — Spawn point selector', () => {
  afterEach(() => {
    clearAllSpawnDefinitions();
  });

  it('should select a random spawn point within radius', () => {
    const def = defineSpawnDefinition('selector-def', { maxSpawned: 10, spawnRadius: 20 });
    addSpawnPoint('selector-def', { id: 'sp-0', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('selector-def', { id: 'sp-1', position: { x: 5, y: 5, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('selector-def', { id: 'sp-2', position: { x: 50, y: 50, z: 0 }, type: 'random', enabled: true, reserved: false });

    const selector = new SpawnPointSelector();
    const ctx: SelectionContext = { origin: { x: 0, y: 0, z: 0 }, radius: 10 };
    const selected = selector.select(def, ctx);
    expect(selected).toBeDefined();
    expect(['selector-def-0', 'selector-def-1']).toContain(selected!.id);
  });

  it('should filter out reserved points', () => {
    const def = defineSpawnDefinition('reserved-def', { maxSpawned: 10, spawnRadius: 20 });
    addSpawnPoint('reserved-def', { id: 'sp-enabled', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('reserved-def', { id: 'sp-reserved', position: { x: 1, y: 1, z: 0 }, type: 'random', enabled: true, reserved: true });

    const selector = new SpawnPointSelector();
    const ctx: SelectionContext = { origin: { x: 0, y: 0, z: 0 }, radius: 100 };
    const selected = selector.select(def, ctx);
    expect(selected!.id).toBe('reserved-def-0');
  });

  it('should return null when no candidates', () => {
    const def = defineSpawnDefinition('empty-def', { maxSpawned: 10, spawnRadius: 20 });
    addSpawnPoint('empty-def', { id: 'sp-out', position: { x: 100, y: 100, z: 0 }, type: 'random', enabled: true, reserved: false });

    const selector = new SpawnPointSelector();
    const ctx: SelectionContext = { origin: { x: 0, y: 0, z: 0 }, radius: 5 };
    expect(selector.select(def, ctx)).toBeNull();
  });

  it('should select best (closest) point', () => {
    const def = defineSpawnDefinition('best-def', { maxSpawned: 10, spawnRadius: 20 });
    addSpawnPoint('best-def', { id: 'sp-far', position: { x: 10, y: 10, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('best-def', { id: 'sp-near', position: { x: 1, y: 1, z: 0 }, type: 'random', enabled: true, reserved: false });

    const selector = new SpawnPointSelector();
    const ctx: SelectionContext = { origin: { x: 0, y: 0, z: 0 }, radius: 20 };
    const best = selector.selectBest(def, ctx);
    expect(best!.id).toBe('best-def-1');
  });

  it('should filter by preferred type', () => {
    const def = defineSpawnDefinition('type-def', { maxSpawned: 10, spawnRadius: 20 });
    addSpawnPoint('type-def', { id: 'sp-random', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('type-def', { id: 'sp-fixed', position: { x: 1, y: 1, z: 0 }, type: 'fixed', enabled: true, reserved: false });

    const selector = new SpawnPointSelector();
    const ctx: SelectionContext = { origin: { x: 0, y: 0, z: 0 }, radius: 20, preferredType: 'fixed' };
    const selected = selector.select(def, ctx);
    expect(selected!.id).toBe('type-def-1');
  });

  it('should get all available points', () => {
    const def = defineSpawnDefinition('avail-def', { maxSpawned: 10, spawnRadius: 20 });
    addSpawnPoint('avail-def', { id: 'sp-a', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('avail-def', { id: 'sp-b', position: { x: 1, y: 1, z: 0 }, type: 'random', enabled: true, reserved: false });

    const selector = new SpawnPointSelector();
    const all = selector.getAllAvailable(def);
    expect(all).toHaveLength(2);
  });
});
