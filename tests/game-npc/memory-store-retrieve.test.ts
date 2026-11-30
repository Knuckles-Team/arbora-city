// GAME-NPC-MEMORY-R001 / R002 — Memory store and retrieve
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-MEMORY-R001 — Memory storage', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should store a memory for an NPC', async () => {
    const { storeMemory, getMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    const entry = storeMemory('npc-1', 'observation', 'Saw a thief');
    expect(entry.id).toMatch(/^mem-/);
    expect(entry.type).toBe('observation');
    expect(entry.description).toBe('Saw a thief');
    expect(entry.relatedNpcId).toBeNull();
    expect(entry.relatedTile).toBeNull();
    expect(entry.emotionalWeight).toBe(0.5);
    expect(entry.timestamp).toBeTypeOf('number');
    clearMemories('npc-1');
  });

  it('should store with high emotional weight and lower decay rate', async () => {
    const { storeMemory, getMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-strong', 'event', 'Very impactful', null, null, 0.9);
    const highMemories = getMemories('npc-strong');
    expect(highMemories[0].emotionalWeight).toBe(0.9);
    expect(highMemories[0].decayRate).toBeLessThan(0.01);
    clearMemories('npc-strong');
  });

  it('should store with low emotional weight and higher decay rate', async () => {
    const { storeMemory, getMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-weak', 'event', 'Fleeting', null, null, 0.1);
    const lowMemories = getMemories('npc-weak');
    expect(lowMemories[0].emotionalWeight).toBeCloseTo(0.1);
    expect(lowMemories[0].decayRate).toBeCloseTo(0.01, 6);
    clearMemories('npc-weak');
  });

  it('should store a memory with related NPC and tile', async () => {
    const { storeMemory, getMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-rel', 'interaction', 'Talked to guard', 'npc-guard', { x: 10, y: 20 }, 0.7);
    const memories = getMemories('npc-rel');
    expect(memories[0].relatedNpcId).toBe('npc-guard');
    expect(memories[0].relatedTile).toEqual({ x: 10, y: 20 });
    clearMemories('npc-rel');
  });

  it('should assign incrementing IDs', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    const e1 = storeMemory('npc-ids', 'observation', 'First');
    const e2 = storeMemory('npc-ids', 'event', 'Second');
    const e3 = storeMemory('npc-ids', 'interaction', 'Third');
    expect(e1.id).toBe('mem-1');
    expect(e2.id).toBe('mem-2');
    expect(e3.id).toBe('mem-3');
    clearMemories('npc-ids');
  });

  it('should retrieve stored memories', async () => {
    const { storeMemory, getMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-ret', 'observation', 'Observed');
    storeMemory('npc-ret', 'event', 'Event');
    const memories = getMemories('npc-ret');
    expect(memories.length).toBe(2);
    clearMemories('npc-ret');
  });

  it('should return empty array for nonexistent NPC', async () => {
    const { getMemories } = await import('../../src/npc/memory/store.ts');
    const memories = getMemories('nonexistent');
    expect(memories).toEqual([]);
  });

  it('should add a custom memory entry', async () => {
    const { storeMemory, getMemories, addMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-add', 'observation', 'First');
    addMemory('npc-add', {
      id: 'custom-id',
      timestamp: Date.now(),
      type: 'location',
      description: 'Second',
      relatedNpcId: null,
      relatedTile: null,
      emotionalWeight: 0.3,
      decayRate: 0.01,
    });
    expect(getMemories('npc-add').length).toBe(2);
    clearMemories('npc-add');
  });

  it('should clear all memories for an NPC', async () => {
    const { storeMemory, getMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-clear', 'event', 'A');
    storeMemory('npc-clear', 'event', 'B');
    clearMemories('npc-clear');
    expect(getMemories('npc-clear').length).toBe(0);
  });

  it('should clear a nonexistent NPC silently', async () => {
    const { clearMemories } = await import('../../src/npc/memory/store.ts');
    clearMemories('ghost-npc');
  });

  it('should count memories for an NPC', async () => {
    const { storeMemory, countMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-count', 'event', 'One');
    expect(countMemories('npc-count')).toBe(1);
    storeMemory('npc-count', 'event', 'Two');
    expect(countMemories('npc-count')).toBe(2);
    clearMemories('npc-count');
  });

  it('should return 0 for nonexistent NPC count', async () => {
    const { countMemories } = await import('../../src/npc/memory/store.ts');
    expect(countMemories('ghost')).toBe(0);
  });

  it('should return all memories across all NPCs', async () => {
    const { storeMemory, getAllMemories, clearMemories } =
      await import('../../src/npc/memory/store.ts');

    storeMemory('npc-a', 'observation', 'A');
    storeMemory('npc-b', 'event', 'B');
    storeMemory('npc-a', 'interaction', 'A2');
    const all = getAllMemories();
    expect(all.length).toBe(3);
    clearMemories('npc-a');
    clearMemories('npc-b');
  });

  it('should return empty array when no memories exist', async () => {
    const { getAllMemories } = await import('../../src/npc/memory/store.ts');
    expect(getAllMemories()).toEqual([]);
  });
});

describe('GAME-NPC-MEMORY-R002 — Memory retrieval', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should retrieve all memories without a query', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { retrieveMemories } =
      await import('../../src/npc/memory/retrieve.ts');

    storeMemory('npc-q', 'observation', 'Obs1');
    storeMemory('npc-q', 'event', 'Ev1');
    const result = retrieveMemories('npc-q');
    expect(result.memories.length).toBe(2);
    expect(result.totalCount).toBe(2);
    expect(result.filteredCount).toBe(2);
    clearMemories('npc-q');
  });

  it('should filter memories by type', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { retrieveMemories } =
      await import('../../src/npc/memory/retrieve.ts');

    storeMemory('npc-type', 'observation', 'Obs1');
    storeMemory('npc-type', 'event', 'Ev1');
    storeMemory('npc-type', 'observation', 'Obs2');

    const result = retrieveMemories('npc-type', { type: 'observation' });
    expect(result.memories.length).toBe(2);
    expect(result.filteredCount).toBe(2);
    for (const m of result.memories) {
      expect(m.type).toBe('observation');
    }
    clearMemories('npc-type');
  });

  it('should filter memories by minimum weight', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { retrieveMemories } =
      await import('../../src/npc/memory/retrieve.ts');

    storeMemory('npc-wt', 'event', 'Strong', null, null, 0.8);
    storeMemory('npc-wt', 'event', 'Weak', null, null, 0.2);
    storeMemory('npc-wt', 'event', 'Med', null, null, 0.5);

    const result = retrieveMemories('npc-wt', { minWeight: 0.5 });
    expect(result.filteredCount).toBe(2);
    for (const m of result.memories) {
      expect(m.emotionalWeight).toBeGreaterThanOrEqual(0.5);
    }
    clearMemories('npc-wt');
  });

  it('should limit results with maxResults', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { retrieveMemories } =
      await import('../../src/npc/memory/retrieve.ts');

    for (let i = 0; i < 5; i++) {
      storeMemory('npc-max', 'event', `Mem ${i}`);
    }

    const result = retrieveMemories('npc-max', { maxResults: 3 });
    expect(result.filteredCount).toBe(3);
    expect(result.memories.length).toBe(3);
    clearMemories('npc-max');
  });

  it('should return empty array when query matches nothing', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { retrieveMemories } =
      await import('../../src/npc/memory/retrieve.ts');

    storeMemory('npc-empty', 'observation', 'Only obs');
    const result = retrieveMemories('npc-empty', { type: 'location' });
    expect(result.memories).toEqual([]);
    expect(result.filteredCount).toBe(0);
    clearMemories('npc-empty');
  });

  it('should get a specific memory by ID', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { getMemoryById } =
      await import('../../src/npc/memory/retrieve.ts');

    const entry = storeMemory('npc-id', 'event', 'Find me');
    const fetched = getMemoryById('npc-id', entry.id);
    expect(fetched).toBeDefined();
    expect(fetched!.description).toBe('Find me');
    clearMemories('npc-id');
  });

  it('should return undefined for non-existent memory ID', async () => {
    const { clearMemories } = await import('../../src/npc/memory/store.ts');
    const { getMemoryById } = await import('../../src/npc/memory/retrieve.ts');

    clearMemories('npc-nope');
    const fetched = getMemoryById('npc-nope', 'fake-id');
    expect(fetched).toBeUndefined();
  });

  it('should find memories related to a specific NPC', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { getMemoriesAboutNpc } =
      await import('../../src/npc/memory/retrieve.ts');

    storeMemory('npc-about', 'observation', 'Saw guard', 'npc-guard');
    storeMemory('npc-about', 'interaction', 'Saw thief', 'npc-thief');

    const guardMemories = getMemoriesAboutNpc('npc-about', 'npc-guard');
    expect(guardMemories).toHaveLength(1);
    expect(guardMemories[0].description).toBe('Saw guard');
    clearMemories('npc-about');
  });

  it('should return empty array when no memories about target NPC', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { getMemoriesAboutNpc } =
      await import('../../src/npc/memory/retrieve.ts');

    storeMemory('npc-target', 'event', 'About someone else', 'npc-other');
    const results = getMemoriesAboutNpc('npc-target', 'npc-missing');
    expect(results).toEqual([]);
    clearMemories('npc-target');
  });
});
