// spec: GAME-ITEMS-COOLDOWN-R002
import { describe, it, expect } from 'vitest';
import {
  buildCooldownDisplay, formatTime, tickCooldown, isCooldownReady,
  toggleCooldownVisibility, tickCooldownForDisplay,
  CooldownDisplay, CooldownState,
} from '../../src/items/cooldown/display';
import type { ItemCooldown } from '../../src/items/types';

function makeCooldown(remaining: number, duration: number): ItemCooldown {
  return {
    itemId: 'fireball',
    duration,
    startTime: Date.now(),
    remaining,
    interrupted: false,
    interruptible: true,
  };
}

function makeCooldownState(remaining: number): CooldownState {
  return {
    itemId: 'fireball',
    duration: 30,
    remaining,
    interrupted: false,
    interruptible: true,
  };
}

describe('GAME-ITEMS-COOLDOWN-R002 — Display cooldown timer on HUD', () => {
  describe('buildCooldownDisplay', () => {
    it('should build a display object with correct properties', () => {
      const cd = makeCooldown(20, 30);
      const display = buildCooldownDisplay(cd);
      expect(display.itemId).toBe('fireball');
      expect(display.remaining).toBe(20);
      expect(display.totalDuration).toBe(30);
      expect(display.progress).toBeCloseTo(20 / 30, 4);
      expect(display.visible).toBe(true);
      expect(display.canUse).toBe(false);
    });

    it('should show color based on progress', () => {
      const displayHigh = buildCooldownDisplay(makeCooldown(25, 30));
      expect(displayHigh.color).toBe('#888888');

      const displayLow = buildCooldownDisplay(makeCooldown(10, 30));
      expect(displayLow.color).toBe('#FF4444');
    });

    it('should format remaining time', () => {
      const display = buildCooldownDisplay(makeCooldown(45, 60));
      expect(display.formattedTime).toContain('s');
    });

    it('should set visible=false when no remaining time', () => {
      const display = buildCooldownDisplay(makeCooldown(0, 30));
      expect(display.visible).toBe(false);
      expect(display.canUse).toBe(true);
    });

    it('should clamp negative remaining to zero', () => {
      const display = buildCooldownDisplay(makeCooldown(-5, 30));
      expect(display.remaining).toBe(0);
      expect(display.canUse).toBe(true);
    });

    it('should handle zero duration', () => {
      const display = buildCooldownDisplay({ ...makeCooldown(0, 0) });
      expect(display.progress).toBe(0);
    });
  });

  describe('formatTime', () => {
    it('should format seconds less than 60 with s suffix', () => {
      expect(formatTime(5)).toBe('5s');
      expect(formatTime(0)).toBe('0s');
    });

    it('should format minutes and seconds correctly', () => {
      expect(formatTime(60)).toBe('1:00');
      expect(formatTime(90)).toBe('1:30');
      expect(formatTime(120)).toBe('2:00');
    });

    it('should pad seconds with leading zero', () => {
      expect(formatTime(61)).toBe('1:01');
    });

    it('should use ceil for fractional seconds', () => {
      expect(formatTime(0.5)).toBe('1s');
    });
  });

  describe('tickCooldown', () => {
    it('should reduce remaining time by delta', () => {
      const cd = makeCooldown(20, 30);
      const updated = tickCooldown(cd, 5000);
      expect(updated.remaining).toBeCloseTo(15, 5);
    });

    it('should not go below zero', () => {
      const cd = makeCooldown(2, 30);
      const updated = tickCooldown(cd, 5000);
      expect(updated.remaining).toBe(0);
    });

    it('should mark as not interrupted after ticking', () => {
      const cd = makeCooldown(20, 30);
      const updated = tickCooldown(cd, 1000);
      expect(updated.interrupted).toBe(false);
    });

    it('should return a new object', () => {
      const cd = makeCooldown(20, 30);
      const updated = tickCooldown(cd, 1000);
      expect(updated).not.toBe(cd);
    });
  });

  describe('tickCooldownForDisplay', () => {
    it('should reduce remaining time for display state', () => {
      const state = makeCooldownState(20);
      const updated = tickCooldownForDisplay(state, 5000);
      expect(updated.remaining).toBeCloseTo(15, 5);
    });

    it('should clamp to zero', () => {
      const state = makeCooldownState(1);
      const updated = tickCooldownForDisplay(state, 5000);
      expect(updated.remaining).toBe(0);
    });

    it('should return a new state object', () => {
      const state = makeCooldownState(20);
      const updated = tickCooldownForDisplay(state, 1000);
      expect(updated).not.toBe(state);
    });
  });

  describe('isCooldownReady', () => {
    it('should return true when remaining is zero', () => {
      expect(isCooldownReady(makeCooldown(0, 30))).toBe(true);
    });

    it('should return true when remaining is negative', () => {
      expect(isCooldownReady(makeCooldown(-5, 30))).toBe(true);
    });

    it('should return false when still cooling down', () => {
      expect(isCooldownReady(makeCooldown(10, 30))).toBe(false);
    });
  });

  describe('toggleCooldownVisibility', () => {
    it('should set interrupted based on visible param', () => {
      const cd = makeCooldown(20, 30);
      const withVisible = toggleCooldownVisibility(cd, true);
      expect(withVisible.interrupted).toBe(true);
      const withHidden = toggleCooldownVisibility(cd, false);
      expect(withHidden.interrupted).toBe(false);
    });

    it('should return a new object', () => {
      const cd = makeCooldown(20, 30);
      const updated = toggleCooldownVisibility(cd, true);
      expect(updated).not.toBe(cd);
    });
  });
});
