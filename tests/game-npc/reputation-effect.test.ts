// GAME-NPC-REPUTATION-R005 — Reputation effects
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-REPUTATION-R005 — Reputation effects', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should apply discount_25 for friend-level reputation', async () => {
    const { setReputation, getReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { applyReputationEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', 60);
    const result = applyReputationEffect('subj', 'tgt');
    expect(result.effect).toBe('discount_25');
    expect(result.score).toBe(60);
    clearReputation('subj');
  });

  it('should apply discount_10 for trusted reputation', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { applyReputationEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', 20);
    const result = applyReputationEffect('subj', 'tgt');
    expect(result.effect).toBe('discount_10');
    clearReputation('subj');
  });

  it('should apply no_discount for neutral reputation', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { applyReputationEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', 0);
    const result = applyReputationEffect('subj', 'tgt');
    expect(result.effect).toBe('no_discount');
    clearReputation('subj');
  });

  it('should apply premium_10 for slightly hostile', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { applyReputationEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', -30);
    const result = applyReputationEffect('subj', 'tgt');
    expect(result.effect).toBe('premium_10');
    clearReputation('subj');
  });

  it('should apply premium_25 for very hostile', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { applyReputationEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', -80);
    const result = applyReputationEffect('subj', 'tgt');
    expect(result.effect).toBe('premium_25');
    clearReputation('subj');
  });

  it('should use 0 as default score for non-existent', async () => {
    const { applyReputationEffect } = await import('../../src/npc/reputation/effect.ts');

    const result = applyReputationEffect('subj', 'tgt');
    expect(result.effect).toBe('no_discount');
    expect(result.score).toBe(0);
  });

  it('should return discount value for friendly reputation', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { getTradeEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', 60);
    const result = getTradeEffect('subj', 'tgt');
    expect(result.discount).toBe(25);
    clearReputation('subj');
  });

  it('should return 0 discount for neutral', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { getTradeEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', 0);
    const result = getTradeEffect('subj', 'tgt');
    expect(result.discount).toBe(0);
    clearReputation('subj');
  });

  it('should return negative discount (premium) for hostile', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { getTradeEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', -30);
    const result = getTradeEffect('subj', 'tgt');
    expect(result.discount).toBe(-10);
    clearReputation('subj');
  });

  it('should return -25 for very hostile', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { getTradeEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', -80);
    const result = getTradeEffect('subj', 'tgt');
    expect(result.discount).toBe(-25);
    clearReputation('subj');
  });

  it('should return level name in result', async () => {
    const { setReputation, clearReputation } =
      await import('../../src/npc/reputation/define.ts');
    const { applyReputationEffect } = await import('../../src/npc/reputation/effect.ts');

    setReputation('subj', 'tgt', 70);
    const result = applyReputationEffect('subj', 'tgt');
    expect(result.levelName).toBe('friend');
    clearReputation('subj');
  });
});
