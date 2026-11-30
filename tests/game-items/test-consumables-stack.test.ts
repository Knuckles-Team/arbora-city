// spec: GAME-ITEMS-CONSUMABLES-R005
import { describe, it, expect } from 'vitest';
import {
  canStack, applyStack, getStackedValue, getStackStatus, getTotalStacks,
  StackCheckResult, StackApplyResult,
} from '../../src/items/consumables/stack';
import type { BuffState } from '../../src/items/consumables/use';

function makeBuff(id: string, stacks: number): BuffState {
  return {
    effectId: id, effectName: id, value: 10,
    durationRemaining: 30, maxStacks: 5, currentStacks: stacks,
  };
}

describe('GAME-ITEMS-CONSUMABLES-R005 — Stack limits', () => {
  describe('canStack', () => {
    it('should allow stacking when under limit', () => {
      const buff: BuffState = makeBuff('heal', 2);
      const result = canStack(buff, 5);
      expect(result.canStack).toBe(true);
      expect(result.currentStacks).toBe(2);
      expect(result.maxStacks).toBe(5);
      expect(result.effectId).toBe('heal');
    });

    it('should deny stacking when at limit', () => {
      const buff: BuffState = makeBuff('heal', 5);
      const result = canStack(buff, 5);
      expect(result.canStack).toBe(false);
    });

    it('should deny stacking when over limit', () => {
      const buff: BuffState = makeBuff('heal', 6);
      const result = canStack(buff, 5);
      expect(result.canStack).toBe(false);
    });

    it('should allow stacking at zero', () => {
      const buff: BuffState = makeBuff('heal', 0);
      const result = canStack(buff, 3);
      expect(result.canStack).toBe(true);
      expect(result.currentStacks).toBe(0);
    });
  });

  describe('applyStack', () => {
    it('should increment stacks when under limit', () => {
      const buff: BuffState = makeBuff('heal', 2);
      const result = applyStack(buff, 5);
      expect(result.success).toBe(true);
      expect(result.newStacks).toBe(3);
      expect(result.rejected).toBe(false);
    });

    it('should reject when at limit', () => {
      const buff: BuffState = makeBuff('heal', 5);
      const result = applyStack(buff, 5);
      expect(result.success).toBe(false);
      expect(result.rejected).toBe(true);
      expect(result.newStacks).toBe(5);
    });

    it('should create a new buff object without mutating original', () => {
      const buff: BuffState = makeBuff('heal', 1);
      const result = applyStack(buff, 5);
      expect(buff.currentStacks).toBe(1);
      expect(result.buff.currentStacks).toBe(2);
    });
  });

  describe('getStackedValue', () => {
    it('should multiply value by current stacks', () => {
      const buff: BuffState = makeBuff('heal', 3);
      expect(getStackedValue(buff)).toBe(30); // 10 * 3
    });

    it('should return zero for zero stacks', () => {
      const buff: BuffState = makeBuff('heal', 0);
      expect(getStackedValue(buff)).toBe(0);
    });

    it('should handle large stack counts', () => {
      const buff: BuffState = makeBuff('heal', 10);
      expect(getStackedValue(buff)).toBe(100);
    });
  });

  describe('getStackStatus', () => {
    it('should report canStack=true for new effect', () => {
      const buffs = new Map<string, BuffState>();
      const result = getStackStatus(buffs, 'heal', 5);
      expect(result.canStack).toBe(true);
      expect(result.currentStacks).toBe(0);
    });

    it('should report stack status for existing effect', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('heal', makeBuff('heal', 3));
      const result = getStackStatus(buffs, 'heal', 5);
      expect(result.canStack).toBe(true);
      expect(result.currentStacks).toBe(3);
    });

    it('should report at-limit status', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('heal', makeBuff('heal', 5));
      const result = getStackStatus(buffs, 'heal', 5);
      expect(result.canStack).toBe(false);
    });
  });

  describe('getTotalStacks', () => {
    it('should sum all stack counts', () => {
      const buffs = new Map<string, BuffState>();
      buffs.set('heal', makeBuff('heal', 3));
      buffs.set('speed', makeBuff('speed', 2));
      expect(getTotalStacks(buffs)).toBe(5);
    });

    it('should return zero for empty buffs', () => {
      expect(getTotalStacks(new Map())).toBe(0);
    });

    it('should sum stacks from single buff', () => {
      const buffs = new Map([['b1', makeBuff('b1', 7)]]);
      expect(getTotalStacks(buffs)).toBe(7);
    });
  });
});
