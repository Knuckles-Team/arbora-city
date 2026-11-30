// spec: HEALTH-R004
// Health bar decrease animation tests
import { describe, it, expect } from 'vitest';
import { animateHealthDecrease, tickHealthDecrease } from '../../src/hud/health/decrease';

describe('HEALTH-R004 — Health bar decrease animation', () => {
  describe('animateHealthDecrease', () => {
    it('should clamp damage to not exceed current health', () => {
      const state = { current: 30, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 100, animationSpeed: 1 });
      expect(result.current).toBe(0);
      expect(result.decreaseProgress).toBe(1.0);
    });

    it('should clamp damage to zero when negative', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: -10, animationSpeed: 1 });
      expect(result.current).toBe(50);
      expect(result.display).toBe(50);
    });

    it('should decrease display value by clamped damage', () => {
      const state = { current: 50, maximum: 100, display: 80, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 30, animationSpeed: 1 });
      expect(result.display).toBe(50); // 80 - 30 = 50
      expect(result.current).toBe(20); // 50 - 30 = 20
    });

    it('should clamp display to not go below zero', () => {
      const state = { current: 50, maximum: 100, display: 20, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 30, animationSpeed: 1 });
      expect(result.display).toBe(0); // 20 - 30 clamped to 0
    });

    it('should set decreaseProgress to 1.0 after animation', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 10, animationSpeed: 1 });
      expect(result.decreaseProgress).toBe(1.0);
    });

    it('should handle zero damage', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 0, animationSpeed: 1 });
      expect(result.display).toBe(50);
      expect(result.current).toBe(50);
      expect(result.decreaseProgress).toBe(1.0);
    });

    it('should preserve other state properties', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 10, animationSpeed: 1 });
      expect(result.visible).toBe(true);
      expect(result.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should handle damage that exactly equals current health', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 50, animationSpeed: 1 });
      expect(result.current).toBe(0);
      expect(result.display).toBe(0);
    });

    it('should use animationSpeed but still set decreaseProgress to 1.0', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = animateHealthDecrease(state, { damageAmount: 20, animationSpeed: 0.5 });
      expect(result.current).toBe(30);
      expect(result.decreaseProgress).toBe(1.0);
    });
  });

  describe('tickHealthDecrease', () => {
    it('should return state unchanged when decreaseProgress is 0', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = tickHealthDecrease(state);
      expect(result).toEqual(state);
      expect(result.decreaseProgress).toBe(0);
    });

    it('should decrease progress by 0.05 per tick', () => {
      const state = { current: 50, maximum: 100, display: 80, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0.5, healthBarUpdated: false };
      const result = tickHealthDecrease(state);
      expect(result.decreaseProgress).toBe(0.45);
    });

    it('should interpolate display toward current', () => {
      // current=50, display=80, progress=0.5
      // interpolated = 50 + (80-50) * 0.45 = 50 + 30*0.45 = 50 + 13.5 = 63.5
      const state = { current: 50, maximum: 100, display: 80, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0.5, healthBarUpdated: false };
      const result = tickHealthDecrease(state);
      expect(result.display).toBeCloseTo(63.5);
    });

    it('should stop at 0 progress (not go negative)', () => {
      const state = { current: 50, maximum: 100, display: 55, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0.02, healthBarUpdated: false };
      const result = tickHealthDecrease(state);
      expect(result.decreaseProgress).toBe(0);
      // When progress reaches 0, display equals current
      expect(result.display).toBe(50);
    });

    it('should interpolate when display is below current', () => {
      // current=50, display=40, progress=0.5
      // interpolated = 50 + (40-50) * 0.45 = 50 + (-10)*0.45 = 50 - 4.5 = 45.5
      const state = { current: 50, maximum: 100, display: 40, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0.5, healthBarUpdated: false };
      const result = tickHealthDecrease(state);
      expect(result.display).toBeCloseTo(45.5);
    });

    it('should handle a fresh animation with display=current', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 1.0, healthBarUpdated: false };
      const result = tickHealthDecrease(state);
      expect(result.display).toBe(50);
      expect(result.decreaseProgress).toBe(0.95);
    });

    it('should return state when progress is already negative', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: -0.1, healthBarUpdated: false };
      const result = tickHealthDecrease(state);
      expect(result).toBe(state);
      expect(result.decreaseProgress).toBe(-0.1);
    });

    it('should progress through multiple ticks toward current', () => {
      let state: any = { current: 50, maximum: 100, display: 80, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 1.0, healthBarUpdated: false };
      for (let i = 0; i < 20; i++) {
        state = tickHealthDecrease(state);
      }
      // After 20 ticks (20 * 0.05 = 1.0), progress should be 0
      expect(state.decreaseProgress).toBe(0);
      // Display should be interpolated to current
      expect(state.display).toBeCloseTo(50);
    });
  });
});
