// GAME-NPC-REPUTATION-R003 / R004 — Reputation decrease and query
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-REPUTATION-R003 — Decrease trust', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should decrease trust with an NPC', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { decreaseTrust } = await import('../../src/npc/reputation/decrease.ts');

    setReputation('subj', 'tgt', 50);
    const result = decreaseTrust('subj', 'tgt', 15, 'rudeness');
    expect(result.oldScore).toBe(50);
    expect(result.newScore).toBe(35);
    expect(result.change).toBe(-15);
    clearReputation('subj');
  });

  it('should clamp to -100', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { decreaseTrust } = await import('../../src/npc/reputation/decrease.ts');

    setReputation('subj', 'tgt', -95);
    const result = decreaseTrust('subj', 'tgt', 20);
    expect(result.newScore).toBe(-100);
    clearReputation('subj');
  });

  it('should start from 0 when no existing reputation', async () => {
    const { decreaseTrust } = await import('../../src/npc/reputation/decrease.ts');
    const { clearReputation } = await import('../../src/npc/reputation/define.ts');

    const result = decreaseTrust('subj', 'tgt', 5);
    expect(result.oldScore).toBe(0);
    expect(result.newScore).toBe(-5);
    clearReputation('subj');
  });

  it('should steal from NPC for -15', async () => {
    const { setReputation, clearReputation } = await import('../../src/npc/reputation/define.ts');
    const { stealFromNpc } = await import('../../src/npc/reputation/decrease.ts');

    setReputation('subj', 'tgt', 20);
    const result = stealFromNpc('subj', 'tgt');
    expect(result.change).toBe(-15);
    expect(result.reason).toBe('theft');
    clearReputation('subj');
  });

  it('should attack NPC for -25', async () => {
    const { setReputation, clearReputation } = await import('../../src/npc/reputation/define.ts');
    const { attackNpc } = await import('../../src/npc/reputation/decrease.ts');

    setReputation('subj', 'tgt', 20);
    const result = attackNpc('subj', 'tgt');
    expect(result.change).toBe(-25);
    expect(result.reason).toBe('attack');
    clearReputation('subj');
  });

  it('should lie to NPC for -10', async () => {
    const { setReputation, clearReputation } = await import('../../src/npc/reputation/define.ts');
    const { lieToNpc } = await import('../../src/npc/reputation/decrease.ts');

    setReputation('subj', 'tgt', 20);
    const result = lieToNpc('subj', 'tgt');
    expect(result.change).toBe(-10);
    expect(result.reason).toBe('deception');
    clearReputation('subj');
  });
});

describe('GAME-NPC-REPUTATION-R004 — Query trust level', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should query trust level with an NPC', async () => {
    const { setReputation, clearReputation } = await import('../../src/npc/reputation/define.ts');
    const { queryTrustLevel } = await import('../../src/npc/reputation/query.ts');

    setReputation('subj', 'tgt', 30);
    const result = queryTrustLevel('subj', 'tgt');
    expect(result.subjectId).toBe('subj');
    expect(result.targetId).toBe('tgt');
    expect(result.score).toBe(30);
    expect(result.level.name).toBe('trusted');
    clearReputation('subj');
  });

  it('should return neutral for non-existent reputation', async () => {
    const { queryTrustLevel } = await import('../../src/npc/reputation/query.ts');

    const result = queryTrustLevel('subj', 'tgt');
    expect(result.score).toBe(0);
    expect(result.level.name).toBe('neutral');
  });

  it('should include recent actions', async () => {
    const { setReputation, clearReputation } = await import('../../src/npc/reputation/define.ts');
    const { increaseTrust } = await import('../../src/npc/reputation/increase.ts');
    const { decreaseTrust } = await import('../../src/npc/reputation/decrease.ts');
    const { queryTrustLevel } = await import('../../src/npc/reputation/query.ts');

    setReputation('subj', 'tgt', 10);
    increaseTrust('subj', 'tgt', 5, 'gift');
    increaseTrust('subj', 'tgt', 3, 'help');
    decreaseTrust('subj', 'tgt', 2, 'rudeness');

    const result = queryTrustLevel('subj', 'tgt');
    expect(result.recentActions.length).toBeGreaterThan(0);
    clearReputation('subj');
  });

  it('should check if friendly (score >= 10)', async () => {
    const { setReputation, clearReputation } = await import('../../src/npc/reputation/define.ts');
    const { isFriendly } = await import('../../src/npc/reputation/query.ts');

    setReputation('subj', 'tgt', 15);
    expect(isFriendly('subj', 'tgt')).toBe(true);

    setReputation('subj', 'tgt2', 5);
    expect(isFriendly('subj', 'tgt2')).toBe(false);
    clearReputation('subj');
  });

  it('should check if hostile (score < -50)', async () => {
    const { setReputation, clearReputation } = await import('../../src/npc/reputation/define.ts');
    const { isHostile } = await import('../../src/npc/reputation/query.ts');

    setReputation('subj', 'tgt', -60);
    expect(isHostile('subj', 'tgt')).toBe(true);

    setReputation('subj', 'tgt2', -40);
    expect(isHostile('subj', 'tgt2')).toBe(false);
    clearReputation('subj');
  });
});
