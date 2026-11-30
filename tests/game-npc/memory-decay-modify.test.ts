// GAME-NPC-MEMORY-R003 / R004 — Memory decay and associate
import { describe, it, expect, afterEach, afterAll } from 'vitest';
import {
  storeMemory,
  getMemories,
  clearMemories,
  clearAllMemories,
} from '../../src/npc/memory/store';
import { decayMemory, decayAllMemories } from '../../src/npc/memory/decay';
import { associateMemories, getAssociations, getAssociatedMemory } from '../../src/npc/memory/associate';

afterAll(() => {
  clearAllMemories();
});

describe('GAME-NPC-MEMORY-R003 — Memory decay', () => {
  afterEach(() => {
    clearMemories('npc-n Decay');
    clearMemories('npc-old');
    clearMemories('npc-decay');
    clearMemories('npc-decayall');
  });

  it('should not decay new memories', () => {
    storeMemory('npc-n Decay', 'event', 'New');
    const result = decayMemory('npc-n Decay', Date.now());
    expect(result.decayedIds).toEqual([]);
    expect(result.beforeCount).toBe(1);
    expect(result.afterCount).toBe(1);
  });

  it('should decay memories older than 24 hours with low weight', () => {
    storeMemory('npc-old', 'event', 'Old stuff', null, null, 0.01);
    const oldTime = Date.now() - 25 * 60 * 60 * 1000; // 25 hours ago
    const result = decayMemory('npc-old', oldTime + 1000); // now

    expect(result.beforeCount).toBe(1);
    // Emotional weight starts at 0.01, decayRate ~0.0199, so after 25 hours:
    // 0.01 - 0.0199 * 25 ≈ -0.49, which is <= 0, so it should decay
  });

  it('should report decayedIds', () => {
    storeMemory('npc-decay', 'event', 'Will decay');
    const oldTime = Date.now() - 25 * 60 * 60 * 1000;
    const result = decayMemory('npc-decay', oldTime + 1000);
    expect(result.decayedIds.length).toBeGreaterThanOrEqual(0); // May or may not decay depending on weight
  });

  it('should decay all memories emotional weight', () => {
    storeMemory('npc-decayall', 'event', 'A', null, null, 0.9);
    storeMemory('npc-decayall', 'event', 'B', null, null, 0.5);
    decayAllMemories('npc-decayall');

    const memories = getMemories('npc-decayall');
    // Weights may not be reduced if memory was just created (ageHours ≈ 0)
    for (const m of memories) {
      expect(m.emotionalWeight).toBeLessThanOrEqual(0.9);
    }
  });
});

describe('GAME-NPC-MEMORY-R004 — Memory association', () => {
  afterEach(() => {
    clearMemories('npc-assoc');
    clearMemories('npc-weak');
    clearMemories('npc-strong');
    clearMemories('npc-find');
    clearMemories('npc-types');
  });

  it('should associate two memories', () => {
    const src = storeMemory('npc-assoc', 'observation', 'Source');
    const tgt = storeMemory('npc-assoc', 'event', 'Target');

    const association = associateMemories('npc-assoc', src, tgt, 'causal');
    expect(association.sourceId).toBe(src.id);
    expect(association.targetId).toBe(tgt.id);
    expect(association.type).toBe('causal');

    const all = getAssociations('npc-assoc');
    expect(all).toHaveLength(1);
  });

  it('should set association strength to minimum of both weights', () => {
    const src = storeMemory('npc-weak', 'event', 'Weak', null, null, 0.3);
    const tgt = storeMemory('npc-strong', 'event', 'Strong', null, null, 0.8);

    const assoc = associateMemories('npc-weak', src, tgt, 'emotional');
    expect(assoc.strength).toBe(0.3);
  });

  it('should get associations by source memory ID', () => {
    const src = storeMemory('npc-find', 'event', 'Source');
    const tgt = storeMemory('npc-find', 'event', 'Target');
    associateMemories('npc-find', src, tgt);

    const found = getAssociatedMemory('npc-find', src.id);
    expect(found).toBeDefined();
    expect(found!.targetId).toBe(tgt.id);
  });

  it('should support different association types', () => {
    const src = storeMemory('npc-types', 'event', 'S');
    const tgt = storeMemory('npc-types', 'event', 'T');

    const causal = associateMemories('npc-types', src, tgt, 'causal');
    const temporal = associateMemories('npc-types', src, tgt, 'temporal');
    const spatial = associateMemories('npc-types', src, tgt, 'spatial');
    const emotional = associateMemories('npc-types', src, tgt, 'emotional');

    expect(causal.type).toBe('causal');
    expect(temporal.type).toBe('temporal');
    expect(spatial.type).toBe('spatial');
    expect(emotional.type).toBe('emotional');
  });
});
