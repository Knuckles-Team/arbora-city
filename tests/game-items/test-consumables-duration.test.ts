// spec: GAME-ITEMS-CONSUMABLES-R003
import { describe, it, expect } from 'vitest';
import { tickDurations, getLongestDuration, getShortestDuration, expiringSoon, DurationTickResult } from '../../src/items/consumables/duration';
import type { BuffState } from '../../src/items/consumables/use';

function makeBuff(id: string, remaining: number): BuffState {
  return {
    effectId: id, effectName: id, value: 10,
    durationRemaining: remaining, maxStacks: 3, currentStacks: 1,
  };
}

describe('GAME-ITEMS-CONSUMABLES-R003 — Track buff duration over time', () => {
  it('should advance buff duration by tick amount', () => {
    const buffs = new Map([['b1', makeBuff('b1', 10)]]);
    const result = tickDurations(buffs, 3000); // 3 seconds
    expect(result.durationRemaining).toBeCloseTo(7, 5);
  });

  it('should flag a buff as expired when duration reaches zero', () => {
    const buffs = new Map([['b1', makeBuff('b1', 0.5)]]);
    const result = tickDurations(buffs, 1000); // 1 second
    expect(result.expired).toBe(true);
    expect(result.expiredBuffs.length).toBe(1);
  });

  it('should set expired buff duration to zero', () => {
    const buffs = new Map([['b1', makeBuff('b1', 2)]]);
    tickDurations(buffs, 3000);
    const buff = buffs.get('b1');
    expect(buff?.durationRemaining).toBe(0);
  });

  it('should not flag non-expired buffs', () => {
    const buffs = new Map([['b1', makeBuff('b1', 50)]]);
    const result = tickDurations(buffs, 1000);
    expect(result.expired).toBe(false);
    expect(result.expiredBuffs.length).toBe(0);
  });

  it('should return the first buff id in the result', () => {
    const buffs = new Map([['b1', makeBuff('b1', 10)]]);
    const result = tickDurations(buffs, 500);
    expect(result.buffId).toBe('b1');
  });

  it('should handle multiple buffs', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('b1', makeBuff('b1', 2));
    buffs.set('b2', makeBuff('b2', 10));
    const result = tickDurations(buffs, 1000);
    // b1 expired (2 -> 1 -> 0), b2 now 9
    expect(result.expired).toBe(true);
    expect(result.expiredBuffs.length).toBe(1);
  });

  it('should handle empty buffs map', () => {
    const buffs = new Map<string, BuffState>();
    const result = tickDurations(buffs, 1000);
    expect(result.expired).toBe(false);
    expect(result.buffId).toBe('');
  });
});

describe('getLongestDuration', () => {
  it('should return the longest remaining duration', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('b1', makeBuff('b1', 5));
    buffs.set('b2', makeBuff('b2', 20));
    buffs.set('b3', makeBuff('b3', 10));
    expect(getLongestDuration(buffs)).toBe(20);
  });

  it('should return zero for empty buffs', () => {
    expect(getLongestDuration(new Map())).toBe(0);
  });

  it('should return correct value with single buff', () => {
    const buffs = new Map([['b1', makeBuff('b1', 42)]]);
    expect(getLongestDuration(buffs)).toBe(42);
  });
});

describe('getShortestDuration', () => {
  it('should return the shortest remaining duration', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('b1', makeBuff('b1', 5));
    buffs.set('b2', makeBuff('b2', 20));
    buffs.set('b3', makeBuff('b3', 10));
    expect(getShortestDuration(buffs)).toBe(5);
  });

  it('should return zero for empty buffs', () => {
    expect(getShortestDuration(new Map())).toBe(0);
  });

  it('should return zero for expired buffs', () => {
    const buffs = new Map([['b1', makeBuff('b1', 0)]]);
    expect(getShortestDuration(buffs)).toBe(0);
  });
});

describe('expiringSoon', () => {
  it('should return true when a buff is within threshold', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('b1', makeBuff('b1', 5));
    buffs.set('b2', makeBuff('b2', 30));
    expect(expiringSoon(buffs, 10)).toBe(true);
  });

  it('should return false when all buffs are far from expiring', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('b1', makeBuff('b1', 60));
    buffs.set('b2', makeBuff('b2', 120));
    expect(expiringSoon(buffs, 10)).toBe(false);
  });

  it('should return false when all buffs are expired', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('b1', makeBuff('b1', 0));
    expect(expiringSoon(buffs, 10)).toBe(false);
  });

  it('should return true when buff duration equals threshold', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('b1', makeBuff('b1', 5));
    expect(expiringSoon(buffs, 5)).toBe(true);
  });
});
