// spec: GAME-ITEMS-CONSUMABLES-R004
import { describe, it, expect } from 'vitest';
import { endBuff, endAllExpired, clearAllBuffs, BuffEndResult } from '../../src/items/consumables/end';
import type { BuffState } from '../../src/items/consumables/use';

function makeBuff(id: string, remaining: number): BuffState {
  return {
    effectId: id, effectName: id, value: 10,
    durationRemaining: remaining, maxStacks: 3, currentStacks: 1,
  };
}

describe('GAME-ITEMS-CONSUMABLES-R004 — End a buff when its duration expires', () => {
  describe('endBuff', () => {
    it('should remove a specific buff by effect ID', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 10));
      buffs.set('buff2', makeBuff('buff2', 20));
      const result = endBuff(buffs, 'buff1');
      expect(result.ended).toBe(true);
      expect(result.buffId).toBe('buff1');
      expect(result.reason).toBe('expired');
      expect(buffs.has('buff1')).toBe(false);
      expect(buffs.has('buff2')).toBe(true);
    });

    it('should return ended=false for non-existent buff', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 10));
      const result = endBuff(buffs, 'nonexistent');
      expect(result.ended).toBe(false);
      expect(result.reason).toBe('cancelled');
    });

    it('should only include active buffs in remainingBuffs', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 0));
      buffs.set('buff2', makeBuff('buff2', 10));
      endBuff(buffs, 'buff2');
      expect(buffs.size).toBe(1);
      expect(buffs.has('buff1')).toBe(true);
    });
  });

  describe('endAllExpired', () => {
    it('should remove all expired buffs', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 0));
      buffs.set('buff2', makeBuff('buff2', 10));
      buffs.set('buff3', makeBuff('buff3', 0));
      const results = endAllExpired(buffs);
      expect(results.length).toBe(2);
      expect(buffs.size).toBe(1);
      expect(buffs.has('buff2')).toBe(true);
    });

    it('should return empty array when no expired buffs', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 10));
      const results = endAllExpired(buffs);
      expect(results).toHaveLength(0);
    });

    it('should include expired buff info in results', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 0));
      const results = endAllExpired(buffs);
      expect(results[0].ended).toBe(true);
      expect(results[0].buffId).toBe('buff1');
      expect(results[0].reason).toBe('expired');
    });

    it('should handle empty map', () => {
      const results = endAllExpired(new Map());
      expect(results).toHaveLength(0);
    });
  });

  describe('clearAllBuffs', () => {
    it('should remove all buffs regardless of state', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 0));
      buffs.set('buff2', makeBuff('buff2', 10));
      const results = clearAllBuffs(buffs);
      expect(results.length).toBe(2);
      expect(buffs.size).toBe(0);
    });

    it('should mark all buffs as cancelled', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('buff1', makeBuff('buff1', 10));
      const results = clearAllBuffs(buffs);
      for (const result of results) {
        expect(result.reason).toBe('cancelled');
        expect(result.ended).toBe(true);
      }
    });

    it('should return empty array for empty map', () => {
      const results = clearAllBuffs(new Map());
      expect(results).toHaveLength(0);
    });
  });
});
