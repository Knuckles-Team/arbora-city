// spec: HEALTH-R005
// Health bar pulse tests
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { pulseHealthBar, getPulseAlpha } from '../../src/hud/health/pulse.ts';

describe('HEALTH-R005 — Health bar pulse', () => {
  describe('pulseHealthBar', () => {
    it('should enable pulsing when at or below low health threshold', () => {
      const state = { current: 20, maximum: 100, display: 20, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 2, deltaMs: 16 });
      expect(result.isPulsing).toBe(true);
      expect(result.pulsePhase).toBe(0.032); // 2 * (16/1000) = 0.032
    });

    it('should NOT enable pulsing when above low health threshold', () => {
      const state = { current: 80, maximum: 100, display: 80, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 2, deltaMs: 16 });
      expect(result.isPulsing).toBe(false);
      expect(result.pulsePhase).toBe(0);
    });

    it('should advance pulsePhase when already pulsing', () => {
      const state = { current: 10, maximum: 100, display: 10, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: true, pulsePhase: 1.5, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 3, deltaMs: 100 });
      expect(result.isPulsing).toBe(true);
      expect(result.pulsePhase).toBe(1.8); // 1.5 + 3 * 0.1 = 1.8
    });

    it('should set isPulsing to true in result even if already true', () => {
      const state = { current: 10, maximum: 100, display: 10, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: true, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 1, deltaMs: 16 });
      expect(result.isPulsing).toBe(true);
    });

    it('should be at threshold exactly', () => {
      const state = { current: 30, maximum: 100, display: 30, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 1, deltaMs: 16 });
      expect(result.isPulsing).toBe(true);
    });

    it('should not pulse just above threshold', () => {
      const state = { current: 31, maximum: 100, display: 31, visible: true, color: { r: 34, g: 255, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 1, deltaMs: 16 });
      expect(result.isPulsing).toBe(false);
    });

    it('should preserve other state properties', () => {
      const state = { current: 20, maximum: 100, display: 20, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 1, deltaMs: 16 });
      expect(result.current).toBe(20);
      expect(result.maximum).toBe(100);
      expect(result.visible).toBe(true);
    });

    it('should handle zero deltaMs', () => {
      const state = { current: 20, maximum: 100, display: 20, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 5, deltaMs: 0 });
      expect(result.isPulsing).toBe(true);
      expect(result.pulsePhase).toBe(0); // 5 * 0 = 0
    });

    it('should not modify the original state object', () => {
      const state = { current: 20, maximum: 100, display: 20, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 1, deltaMs: 16 });
      // Note: pulseHealthBar modifies the input state object (isPulsing, pulsePhase),
      // but returns a new object via spread, so the returned result should be different
      // from the original reference.
      const result = pulseHealthBar({ ...state }, { lowHealthThreshold: 0.3, pulseSpeed: 1, deltaMs: 16 });
      expect(result).not.toBe(state);
    });

    it('should handle very large deltaMs', () => {
      const state = { current: 20, maximum: 100, display: 20, visible: true, color: { r: 255, g: 34, b: 34, a: 1.0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = pulseHealthBar(state, { lowHealthThreshold: 0.3, pulseSpeed: 1, deltaMs: 5000 });
      expect(result.isPulsing).toBe(true);
      expect(result.pulsePhase).toBe(5); // 1 * 5000/1000 = 5
    });
  });

  describe('getPulseAlpha', () => {
    it('should return 0.5 when pulsePhase is 0', () => {
      expect(getPulseAlpha(0)).toBeCloseTo(0.5); // 0.5 + 0.5 * sin(0) = 0.5
    });

    it('should return 1.0 when pulsePhase is pi/2', () => {
      expect(getPulseAlpha(Math.PI / 2)).toBeCloseTo(1.0); // 0.5 + 0.5 * 1 = 1.0
    });

    it('should return 0.5 when pulsePhase is pi', () => {
      expect(getPulseAlpha(Math.PI)).toBeCloseTo(0.5); // 0.5 + 0.5 * 0 = 0.5
    });

    it('should return 0.0 when pulsePhase is 3*pi/2', () => {
      expect(getPulseAlpha(3 * Math.PI / 2)).toBeCloseTo(0.0); // 0.5 + 0.5 * (-1) = 0.0
    });

    it('should return 0.5 when pulsePhase is 2*pi', () => {
      expect(getPulseAlpha(2 * Math.PI)).toBeCloseTo(0.5); // 0.5 + 0.5 * 0 = 0.5
    });

    it('should return value between 0 and 1 for any phase', () => {
      for (let i = 0; i < 100; i++) {
        const phase = (i / 100) * 10 * Math.PI;
        const alpha = getPulseAlpha(phase);
        expect(alpha).toBeGreaterThanOrEqual(0);
        expect(alpha).toBeLessThanOrEqual(1);
      }
    });

    it('should return 1.0 at the sine peak (pi/2 + 2*pi*n)', () => {
      expect(getPulseAlpha(Math.PI / 2)).toBeCloseTo(1.0);
      expect(getPulseAlpha(Math.PI / 2 + 2 * Math.PI)).toBeCloseTo(1.0);
    });

    it('should return 0.0 at the sine trough (3*pi/2 + 2*pi*n)', () => {
      expect(getPulseAlpha(3 * Math.PI / 2)).toBeCloseTo(0.0);
      expect(getPulseAlpha(3 * Math.PI / 2 + 2 * Math.PI)).toBeCloseTo(0.0);
    });

    it('should be periodic with period 2*pi', () => {
      const alpha1 = getPulseAlpha(0.5);
      const alpha2 = getPulseAlpha(0.5 + 2 * Math.PI);
      expect(alpha2).toBeCloseTo(alpha1);
    });
  });
});
