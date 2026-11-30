// GAME-NPC-MEMORY-R004 / R005 / R006 — Memory associate, modify behavior, delete
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-MEMORY-R005 — Modify behavior from memory', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should return neutrality when no memories exist', async () => {
    const { clearMemories } = await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    clearMemories('npc-beh');
    const result = modifyBehaviorFromMemory('npc-beh');
    expect(result.behavior).toBe('neutrality');
    expect(result.confidence).toBe(0);
    expect(result.influencingMemories).toEqual([]);
  });

  it('should return friendship for high average weight', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-friend', 'event', 'Good encounter', null, null, 0.9);
    storeMemory('npc-friend', 'event', 'Also good', null, null, 0.8);
    const result = modifyBehaviorFromMemory('npc-friend');
    expect(result.behavior).toBe('friendship');
    expect(result.confidence).toBeGreaterThan(0);
    clearMemories('npc-friend');
  });

  it('should return trust for moderate positive weight', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-trust', 'event', 'Mildly positive', null, null, 0.5);
    storeMemory('npc-trust', 'event', 'Somewhat good', null, null, 0.4);
    const result = modifyBehaviorFromMemory('npc-trust');
    expect(result.behavior).toBe('trust');
    clearMemories('npc-trust');
  });

  it('should return fear for negative weight memories', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-fear', 'event', 'Unsettling', null, null, -0.5);
    storeMemory('npc-fear', 'event', 'Creepy', null, null, -0.4);
    // avg = (-0.5 + -0.4) / 2 = -0.45 < -0.3, so fear
    const result = modifyBehaviorFromMemory('npc-fear');
    expect(result.behavior).toBe('fear');
    clearMemories('npc-fear');
  });

  it('should return neutrality for mixed memories near zero', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-neut', 'event', 'Positive', null, null, 0.4);
    storeMemory('npc-neut', 'event', 'Negative', null, null, -0.3);
    // avg = (0.4 - 0.3) / 2 = 0.05 → neutrality
    const result = modifyBehaviorFromMemory('npc-neut');
    expect(result.behavior).toBe('neutrality');
    clearMemories('npc-neut');
  });

  it('should collect strong memories as influencing', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-s', 'event', 'Strong', null, null, 0.9);
    storeMemory('npc-s', 'event', 'Also strong', null, null, 0.8);
    storeMemory('npc-s', 'event', 'Weak', null, null, 0.3);
    const result = modifyBehaviorFromMemory('npc-s');
    // 0.9 and 0.8 are > 0.7, 0.3 is not
    expect(result.influencingMemories.length).toBe(2);
    clearMemories('npc-s');
  });

  it('should return empty influencingMemories when no strong memories', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-weak', 'event', 'Weak 1', null, null, 0.3);
    storeMemory('npc-weak', 'event', 'Weak 2', null, null, 0.2);
    const result = modifyBehaviorFromMemory('npc-weak');
    expect(result.influencingMemories).toEqual([]);
    clearMemories('npc-weak');
  });

  it('should cap confidence at 1.0', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-max', 'event', 'Max', null, null, 1.0);
    const result = modifyBehaviorFromMemory('npc-max');
    expect(result.confidence).toBeLessThanOrEqual(1);
    clearMemories('npc-max');
  });

  it('should include npcId in result', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { modifyBehaviorFromMemory } =
      await import('../../src/npc/memory/modify.ts');

    storeMemory('npc-id', 'event', 'Test');
    const result = modifyBehaviorFromMemory('npc-id');
    expect(result.npcId).toBe('npc-id');
    clearMemories('npc-id');
  });
});

describe('GAME-NPC-MEMORY-R004 — Memory association', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should associate two memories with causal type', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { associateMemories, getAssociations } =
      await import('../../src/npc/memory/associate.ts');

    const src = storeMemory('npc-assoc', 'observation', 'Source');
    const tgt = storeMemory('npc-assoc', 'event', 'Target');
    const assoc = associateMemories('npc-assoc', src, tgt, 'causal');

    expect(assoc.sourceId).toBe(src.id);
    expect(assoc.targetId).toBe(tgt.id);
    expect(assoc.type).toBe('causal');
    expect(assoc.strength).toBe(0.5);
    const all = getAssociations('npc-assoc');
    expect(all).toHaveLength(1);
    clearMemories('npc-assoc');
  });

  it('should set strength to minimum of both emotional weights', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { associateMemories } =
      await import('../../src/npc/memory/associate.ts');

    const weak = storeMemory('npc-w', 'event', 'Weak', null, null, 0.3);
    const strong = storeMemory('npc-s', 'event', 'Strong', null, null, 0.8);
    const assoc = associateMemories('npc-w', weak, strong, 'emotional');
    expect(assoc.strength).toBe(0.3);
    clearMemories('npc-w');
    clearMemories('npc-s');
  });

  it('should get associations by source memory ID', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { associateMemories, getAssociatedMemory } =
      await import('../../src/npc/memory/associate.ts');

    const src = storeMemory('npc-find', 'event', 'Source');
    const tgt = storeMemory('npc-find', 'event', 'Target');
    associateMemories('npc-find', src, tgt);

    const found = getAssociatedMemory('npc-find', src.id);
    expect(found).toBeDefined();
    expect(found!.targetId).toBe(tgt.id);
    clearMemories('npc-find');
  });

  it('should support all association types', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { associateMemories } =
      await import('../../src/npc/memory/associate.ts');

    const src = storeMemory('npc-t', 'event', 'S');
    const tgt = storeMemory('npc-t', 'event', 'T');

    const causal = associateMemories('npc-t', src, tgt, 'causal');
    const temporal = associateMemories('npc-t', src, tgt, 'temporal');
    const spatial = associateMemories('npc-t', src, tgt, 'spatial');
    const emotional = associateMemories('npc-t', src, tgt, 'emotional');

    expect(causal.type).toBe('causal');
    expect(temporal.type).toBe('temporal');
    expect(spatial.type).toBe('spatial');
    expect(emotional.type).toBe('emotional');
    clearMemories('npc-t');
  });

  it('should default to causal type', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { associateMemories } =
      await import('../../src/npc/memory/associate.ts');

    const src = storeMemory('npc-def', 'event', 'S');
    const tgt = storeMemory('npc-def', 'event', 'T');
    const assoc = associateMemories('npc-def', src, tgt);
    expect(assoc.type).toBe('causal');
    clearMemories('npc-def');
  });

  it('should return empty array for npc with no associations', async () => {
    const { getAssociations } =
      await import('../../src/npc/memory/associate.ts');
    expect(getAssociations('npc-empty')).toEqual([]);
  });

  it('should return undefined when no association found by source ID', async () => {
    const { getAssociatedMemory } =
      await import('../../src/npc/memory/associate.ts');
    const found = getAssociatedMemory('npc-gone', 'fake-id');
    expect(found).toBeUndefined();
  });
});

describe('GAME-NPC-MEMORY-R006 — Delete old memories', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should not delete recent memories with default max age', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { deleteOldMemories } =
      await import('../../src/npc/memory/delete.ts');

    clearMemories('npc-recent');
    const entry = storeMemory('npc-recent', 'event', 'New');
    const result = deleteOldMemories('npc-recent');
    expect(result.deletedCount).toBe(0);
    expect(result.remainingCount).toBe(1);
    clearMemories('npc-recent');
  });

  it('should delete very old memories with tiny maxAgeMs', async () => {
    const { addMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { deleteOldMemories } =
      await import('../../src/npc/memory/delete.ts');

    clearMemories('npc-old');
    const oldTime = Date.now() - 8 * 86400000;
    addMemory('npc-old', {
      id: 'old-mem',
      timestamp: oldTime,
      type: 'event',
      description: 'Old stuff',
      relatedNpcId: null,
      relatedTile: null,
      emotionalWeight: 0.01,
      decayRate: 0.02,
    });
    const result = deleteOldMemories('npc-old', 1);
    expect(result.deletedCount).toBe(1);
    expect(result.remainingCount).toBe(0);
    clearMemories('npc-old');
  });

  it('should only delete memories older than maxAgeMs', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { deleteOldMemories } =
      await import('../../src/npc/memory/delete.ts');

    clearMemories('npc-age');
    storeMemory('npc-age', 'event', 'Very recent');
    const result = deleteOldMemories('npc-age', 10000000000);
    expect(result.deletedCount).toBe(0);
    expect(result.remainingCount).toBe(1);
    clearMemories('npc-age');
  });

  it('should return deleted IDs', async () => {
    const { storeMemory, addMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { deleteOldMemories } =
      await import('../../src/npc/memory/delete.ts');

    clearMemories('npc-ids');
    const oldTime = Date.now() - 86400000;
    const entry = storeMemory('npc-ids', 'event', 'Delete me');
    // Override timestamp by replacing
    addMemory('npc-ids', { ...entry, timestamp: oldTime });

    const result = deleteOldMemories('npc-ids', 1);
    expect(result.deletedIds).toContain(entry.id);
    clearMemories('npc-ids');
  });

  it('should handle NPC with no memories', async () => {
    const { clearMemories } = await import('../../src/npc/memory/store.ts');
    const { deleteOldMemories } =
      await import('../../src/npc/memory/delete.ts');

    clearMemories('npc-empty');
    const result = deleteOldMemories('npc-empty');
    expect(result.deletedCount).toBe(0);
    expect(result.remainingCount).toBe(0);
  });

  it('should return npcId in result', async () => {
    const { storeMemory, clearMemories } =
      await import('../../src/npc/memory/store.ts');
    const { deleteOldMemories } =
      await import('../../src/npc/memory/delete.ts');

    clearMemories('npc-npcid');
    storeMemory('npc-npcid', 'event', 'Test');
    const result = deleteOldMemories('npc-npcid');
    expect(result.npcId).toBe('npc-npcid');
    clearMemories('npc-npcid');
  });
});
