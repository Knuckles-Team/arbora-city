// GAME-NPC-MEMORY-R003 / R006 — Memory decay and delete
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { MemoryEntry } from '../../src/npc/base-types.js';

const T = 1_000_000_000_000; // base time

describe('GAME-NPC-MEMORY-R003 — Memory decay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(T);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.resetModules();
  });

  it('should not decay recent memories (less than 24 hours)', async () => {
    const { storeMemory, getMemories, clearMemories, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayMemory } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    storeMemory('npc-r003-a', 'observation', 'Recent', null, null, 0.8);
    const result = decayMemory('npc-r003-a', T);
    expect(result.decayedIds.length).toBe(0);
    const memories = getMemories('npc-r003-a');
    expect(memories[0].emotionalWeight).toBe(0.8);
  });

  it('should decay old memories (more than 24 hours)', async () => {
    const { addMemory, getMemories, clearMemories, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayMemory } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    const oldTime = T - (48 * 60 * 60 * 1000); // 48 hours ago
    addMemory('npc-r003-b', {
      id: 'm-old', timestamp: oldTime, type: 'observation', description: 'Old',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.02,
    });
    const result = decayMemory('npc-r003-b', T);
    expect(result.beforeCount).toBe(1);
    expect(result.decayedIds.length).toBe(1);
    expect(result.afterCount).toBe(0);
  });

  it('should mark memory as decayed when emotional weight reaches 0', async () => {
    const { addMemory, clearMemories, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayMemory } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    const oldTime = T - (48 * 60 * 60 * 1000);
    addMemory('npc-r003-c', {
      id: 'm-zero', timestamp: oldTime, type: 'event', description: 'Zero',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.02,
    });
    const result = decayMemory('npc-r003-c', T);
    expect(result.decayedIds.length).toBe(1);
  });

  it('should return correct DecayResult structure', async () => {
    const { addMemory, clearMemories, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayMemory } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    const oldTime = T - (48 * 60 * 60 * 1000);
    addMemory('npc-r003-d', {
      id: 'm1', timestamp: oldTime, type: 'observation', description: 'A',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.02,
    });
    addMemory('npc-r003-d', {
      id: 'm2', timestamp: oldTime, type: 'event', description: 'B',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.3, decayRate: 0.02,
    });
    addMemory('npc-r003-d', {
      id: 'm3', timestamp: oldTime, type: 'interaction', description: 'C',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.5, decayRate: 0.02,
    });
    addMemory('npc-r003-d', {
      id: 'm4', timestamp: oldTime, type: 'observation', description: 'D',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.7, decayRate: 0.02,
    });
    const result = decayMemory('npc-r003-d', T);
    expect(result.beforeCount).toBe(4);
    expect(result.afterCount).toBe(0);
    expect(result.decayedIds.length).toBe(4);
  });

  it('should not decay memories when weight stays positive', async () => {
    const { addMemory, getMemories, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayMemory } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    const oldTime = T - (25 * 60 * 60 * 1000);
    addMemory('npc-r003-e', {
      id: 'm-slow', timestamp: oldTime, type: 'observation', description: 'Slow',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.5, decayRate: 0.001,
    });
    const result = decayMemory('npc-r003-e', T);
    expect(result.decayedIds.length).toBe(0);
    expect(getMemories('npc-r003-e')[0].emotionalWeight).toBeCloseTo(0.475, 4);
  });

  it('should not decay memories with weight exactly at 0 after calculation', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayMemory } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    const oldTime = T - (25 * 60 * 60 * 1000);
    addMemory('npc-r003-f', {
      id: 'm-exact', timestamp: oldTime, type: 'observation', description: 'Exact',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.025, decayRate: 0.001,
    });
    const result = decayMemory('npc-r003-f', T);
    expect(result.decayedIds).toContain('m-exact');
  });

  it('should decayAllMemories for an NPC', async () => {
    const { addMemory, getMemories, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayAllMemories } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    const oldTime = T - (100 * 60 * 60 * 1000); // 100 hours ago
    addMemory('npc-r003-g', {
      id: 'm1', timestamp: oldTime, type: 'observation', description: 'A',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.5, decayRate: 0.02,
    });
    addMemory('npc-r003-g', {
      id: 'm2', timestamp: oldTime, type: 'event', description: 'B',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.3, decayRate: 0.03,
    });
    addMemory('npc-r003-g', {
      id: 'm3', timestamp: T, type: 'interaction', description: 'C',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.9, decayRate: 0.001,
    });
    decayAllMemories('npc-r003-g', T);
    const memories = getMemories('npc-r003-g');
    expect(memories[0].emotionalWeight).toBe(0);
    expect(memories[1].emotionalWeight).toBe(0);
    expect(memories[2].emotionalWeight).toBe(0.9);
  });

  it('should clamp emotional weight to 0 after decay', async () => {
    const { addMemory, getMemories, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { decayAllMemories } = await import('../../src/npc/memory/decay.js');

    resetModuleState();
    const oldTime = T - (10000 * 60 * 60 * 1000); // 10000 hours ago
    addMemory('npc-r003-h', {
      id: 'm-extreme', timestamp: oldTime, type: 'observation', description: 'Ancient',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.99, decayRate: 0.001,
    });
    decayAllMemories('npc-r003-h', T);
    const memories = getMemories('npc-r003-h');
    expect(memories[0].emotionalWeight).toBe(0);
  });
});

describe('GAME-NPC-MEMORY-R006 — Delete old memories', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(T);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.resetModules();
  });

  it('should delete memories older than maxAgeMs', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    const oldTime = T - (8 * 24 * 60 * 60 * 1000); // 8 days ago (default 7 days)
    addMemory('npc-r006-a', {
      id: 'old-mem', timestamp: oldTime, type: 'observation', description: 'Old',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.001,
    });
    const result = deleteOldMemories('npc-r006-a');
    expect(result.deletedCount).toBe(1);
    expect(result.remainingCount).toBe(0);
  });

  it('should not delete any memories within the age limit', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    const recent = T - (12 * 60 * 60 * 1000); // 12 hours ago
    addMemory('npc-r006-b', {
      id: 'm-recent', timestamp: recent, type: 'observation',
      description: 'Recent', relatedNpcId: null, relatedTile: null,
      emotionalWeight: 0.5, decayRate: 0.001,
    });
    const result = deleteOldMemories('npc-r006-b', 24 * 60 * 60 * 1000);
    expect(result.deletedCount).toBe(0);
    expect(result.remainingCount).toBe(1);
  });

  it('should use the default 7-day max age', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    const oldTime = T - (8 * 24 * 60 * 60 * 1000); // 8 days ago
    addMemory('npc-r006-c', {
      id: 'old-def', timestamp: oldTime, type: 'observation', description: 'Old',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.001,
    });
    const result = deleteOldMemories('npc-r006-c');
    expect(result.deletedCount).toBe(1);
  });

  it('should accept a custom maxAgeMs', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    const oldTime = T - (8 * 24 * 60 * 60 * 1000); // 8 days ago
    addMemory('npc-r006-d', {
      id: 'custom-age', timestamp: oldTime, type: 'observation', description: 'Old',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.001,
    });
    const result = deleteOldMemories('npc-r006-d', 10 * 24 * 60 * 60 * 1000);
    expect(result.deletedCount).toBe(0);
  });

  it('should return empty result for NPC with no memories', async () => {
    const { resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    const result = deleteOldMemories('npc-r006-e');
    expect(result.deletedCount).toBe(0);
    expect(result.remainingCount).toBe(0);
  });

  it('should delete all memories if all are older than maxAgeMs', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    const oldTime = T - (48 * 60 * 60 * 1000); // 48 hours ago
    addMemory('npc-r006-f', {
      id: 'm1', timestamp: oldTime, type: 'observation', description: 'A',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.001,
    });
    addMemory('npc-r006-f', {
      id: 'm2', timestamp: oldTime, type: 'event', description: 'B',
      relatedNpcId: null, relatedTile: null, emotionalWeight: 0.2, decayRate: 0.001,
    });
    const result = deleteOldMemories('npc-r006-f', 24 * 60 * 60 * 1000);
    expect(result.deletedCount).toBe(2);
    expect(result.remainingCount).toBe(0);
  });

  it('should handle zero maxAgeMs (delete all with age > 0)', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    addMemory('npc-r006-g', {
      id: 'm-zero-max', timestamp: T - 1000, type: 'observation',
      description: 'Fresh', relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.001,
    });
    const result = deleteOldMemories('npc-r006-g', 0);
    expect(result.deletedCount).toBe(1);
  });

  it('should handle very large maxAgeMs (delete nothing)', async () => {
    const { addMemory, resetModuleState } =
      await import('../../src/npc/memory/store.js');
    const { deleteOldMemories } = await import('../../src/npc/memory/delete.js');

    resetModuleState();
    addMemory('npc-r006-h', {
      id: 'm-infinite', timestamp: T - 1000, type: 'observation',
      description: 'Old', relatedNpcId: null, relatedTile: null, emotionalWeight: 0.1, decayRate: 0.001,
    });
    const result = deleteOldMemories('npc-r006-h', Infinity);
    expect(result.deletedCount).toBe(0);
  });
});
