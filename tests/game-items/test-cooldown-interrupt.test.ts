// spec: GAME-ITEMS-COOLDOWN-R003
import { describe, it, expect } from 'vitest';
import {
  interruptOnDamage, resetCooldown, setCooldown,
  InterruptResult,
} from '../../src/items/cooldown/interrupt';
import type { ItemCooldown } from '../../src/items/types';

function makeCooldown(remaining: number, interruptible: boolean = true): ItemCooldown {
  return {
    itemId: 'fireball',
    duration: 30,
    startTime: Date.now(),
    remaining,
    interrupted: false,
    interruptible,
  };
}

describe('GAME-ITEMS-COOLDOWN-R003 — Interrupt cooldown on damage', () => {
  describe('interruptOnDamage', () => {
    it('should reduce remaining time by damage * 0.5 for interruptible cooldowns', () => {
      const cd = makeCooldown(20, true);
      const result = interruptOnDamage(cd, 6);
      expect(result.interrupted).toBe(true);
      expect(result.remainingBefore).toBe(20);
      expect(result.remainingAfter).toBeCloseTo(17, 5);
    });

    it('should clamp remaining to zero', () => {
      const cd = makeCooldown(2, true);
      const result = interruptOnDamage(cd, 10);
      expect(result.remainingAfter).toBe(0);
    });

    it('should not interrupt non-interruptible cooldowns', () => {
      const cd = makeCooldown(20, false);
      const result = interruptOnDamage(cd, 5);
      expect(result.interrupted).toBe(false);
      expect(result.remainingBefore).toBe(20);
      expect(result.remainingAfter).toBe(20);
    });

    it('should return zero when cooldown already expired', () => {
      const cd = makeCooldown(0, true);
      const result = interruptOnDamage(cd, 5);
      expect(result.interrupted).toBe(false);
      expect(result.remainingBefore).toBe(0);
      expect(result.remainingAfter).toBe(0);
    });

    it('should return zero remaining when already at zero', () => {
      const cd = makeCooldown(0, true);
      const result = interruptOnDamage(cd, 1);
      expect(result.interrupted).toBe(false);
      expect(result.remainingBefore).toBe(0);
    });

    it('should handle zero damage', () => {
      const cd = makeCooldown(20, true);
      const result = interruptOnDamage(cd, 0);
      expect(result.remainingBefore).toBe(20);
      expect(result.remainingAfter).toBe(20);
    });
  });

  describe('resetCooldown', () => {
    it('should reset remaining to zero', () => {
      const cd = makeCooldown(20, true);
      const result = resetCooldown(cd);
      expect(result.remaining).toBe(0);
      expect(result.interrupted).toBe(false);
    });

    it('should return a new object', () => {
      const cd = makeCooldown(20, true);
      const result = resetCooldown(cd);
      expect(result).not.toBe(cd);
    });

    it('should preserve other properties', () => {
      const cd = makeCooldown(20, true);
      const result = resetCooldown(cd);
      expect(result.itemId).toBe('fireball');
      expect(result.duration).toBe(30);
    });
  });

  describe('setCooldown', () => {
    it('should create a new cooldown with correct values', () => {
      const cd = setCooldown('lightning_bolt', 15, true);
      expect(cd.itemId).toBe('lightning_bolt');
      expect(cd.duration).toBe(15);
      expect(cd.remaining).toBe(15);
      expect(cd.interruptible).toBe(true);
      expect(cd.interrupted).toBe(false);
    });

    it('should default interruptible to true', () => {
      const cd = setCooldown('fireball', 10);
      expect(cd.interruptible).toBe(true);
    });

    it('should set interruptible=false when specified', () => {
      const cd = setCooldown('ultimate', 60, false);
      expect(cd.interruptible).toBe(false);
    });

    it('should set startTime to current time', () => {
      const cd = setCooldown('fireball', 10);
      expect(cd.startTime).toBeLessThanOrEqual(Date.now());
    });
  });
});
