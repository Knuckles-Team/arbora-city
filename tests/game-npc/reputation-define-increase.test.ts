// GAME-NPC-REPUTATION-R001 / R002 — Reputation define and increase
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-REPUTATION-R001 — Reputation define', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should get trust level for a score', async () => {
    const { getTrustLevel } = await import('../../src/npc/reputation/define.ts');

    const level = getTrustLevel(75);
    expect(level.name).toBe('friend');
    expect(level.minScore).toBe(50);
    expect(level.maxScore).toBe(100);
  });

  it('should return neutral for score near 0', async () => {
    const { getTrustLevel } = await import('../../src/npc/reputation/define.ts');

    const level = getTrustLevel(5);
    expect(level.name).toBe('neutral');
  });

  it('should return hostile for very negative score', async () => {
    const { getTrustLevel } = await import('../../src/npc/reputation/define.ts');

    const level = getTrustLevel(-75);
    expect(level.name).toBe('hostile');
  });

  it('should return distrusted for moderate negative score', async () => {
    const { getTrustLevel } = await import('../../src/npc/reputation/define.ts');

    const level = getTrustLevel(-30);
    expect(level.name).toBe('distrusted');
  });

  it('should return trusted for moderate positive score', async () => {
    const { getTrustLevel } = await import('../../src/npc/reputation/define.ts');

    const level = getTrustLevel(30);
    expect(level.name).toBe('trusted');
  });

  it('should clamp reputation score', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');

    setReputation('sub', 'tgt', 200);
    const record = getReputation('sub', 'tgt');
    expect(record!.score).toBe(100);
    clearReputation('sub');
  });

  it('should set and get reputation', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');

    setReputation('npc-a', 'npc-b', 25);
    const record = getReputation('npc-a', 'npc-b');
    expect(record).toBeDefined();
    expect(record!.score).toBe(25);
    clearReputation('npc-a');
  });

  it('should return undefined for non-existent reputation', async () => {
    const { getReputation } = await import('../../src/npc/reputation/define.ts');
    expect(getReputation('npc-a', 'npc-b')).toBeUndefined();
  });

  it('should get all reputations for a subject', async () => {
    const { setReputation, getAllReputations, clearReputation } =
      await import('../../src/npc/reputation/define.ts');

    setReputation('npc-sub', 'npc-tgt1', 20);
    setReputation('npc-sub', 'npc-tgt2', -10);
    const all = getAllReputations('npc-sub');
    expect(all.size).toBe(2);
    clearReputation('npc-sub');
  });

  it('should return empty map for subject with no reputations', async () => {
    const { getAllReputations } = await import('../../src/npc/reputation/define.ts');
    const all = getAllReputations('npc-empty');
    expect(all.size).toBe(0);
  });

  it('should clear all reputations for a subject', async () => {
    const { setReputation, getAllReputations, clearReputation } =
      await import('../../src/npc/reputation/define.ts');

    setReputation('npc-clear', 'tgt-1', 50);
    setReputation('npc-clear', 'tgt-2', -50);
    clearReputation('npc-clear');
    expect(getAllReputations('npc-clear').size).toBe(0);
  });
});

describe('GAME-NPC-REPUTATION-R002 — Increase trust', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should increase trust with an NPC', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { increaseTrust } = await import('../../src/npc/reputation/increase.ts');

    setReputation('subj', 'tgt', 20);
    const result = increaseTrust('subj', 'tgt', 10, 'help');
    expect(result.oldScore).toBe(20);
    expect(result.newScore).toBe(30);
    expect(result.change).toBe(10);
    expect(result.reason).toBe('help');
    clearReputation('subj');
  });

  it('should cap at 100', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { increaseTrust } = await import('../../src/npc/reputation/increase.ts');

    setReputation('subj', 'tgt', 95);
    const result = increaseTrust('subj', 'tgt', 10);
    expect(result.newScore).toBe(100);
    clearReputation('subj');
  });

  it('should start from 0 when no existing reputation', async () => {
    const { increaseTrust } = await import('../../src/npc/reputation/increase.ts');
    const { clearReputation } = await import('../../src/npc/reputation/define.ts');

    const result = increaseTrust('subj', 'tgt', 5);
    expect(result.oldScore).toBe(0);
    expect(result.newScore).toBe(5);
    clearReputation('subj');
  });

  it('should add reason to existing record', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { increaseTrust } = await import('../../src/npc/reputation/increase.ts');

    setReputation('subj', 'tgt', 10);
    increaseTrust('subj', 'tgt', 5, 'gift');
    increaseTrust('subj', 'tgt', 5, 'help');
    const record = getReputation('subj', 'tgt');
    expect(record!.reasons.length).toBe(2);
    expect(record!.reasons).toContain('gift');
    clearReputation('subj');
  });

  it('should give a gift for +5', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { giveGift } = await import('../../src/npc/reputation/increase.ts');

    setReputation('subj', 'tgt', 20);
    const result = giveGift('subj', 'tgt');
    expect(result.change).toBe(5);
    expect(result.reason).toBe('gift_received');
    clearReputation('subj');
  });

  it('should help an NPC for +3', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { helpNpc } = await import('../../src/npc/reputation/increase.ts');

    setReputation('subj', 'tgt', 20);
    const result = helpNpc('subj', 'tgt');
    expect(result.change).toBe(3);
    clearReputation('subj');
  });

  it('should compliment an NPC for +2', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { complimentNpc } = await import('../../src/npc/reputation/increase.ts');

    setReputation('subj', 'tgt', 20);
    const result = complimentNpc('subj', 'tgt');
    expect(result.change).toBe(2);
    clearReputation('subj');
  });
});
