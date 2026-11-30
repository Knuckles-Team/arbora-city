// spec: HEALTH-R003
// Health bar color change tests
import { describe, it, expect } from 'vitest';
import { changeHealthBarColor, getColorForHealth } from '../../src/hud/health/color.ts';

describe('HEALTH-R003 — Health bar color', () => {
  describe('changeHealthBarColor', () => {
    it('should return green when health percentage is above 60%', () => {
      const state = { current: 80, maximum: 100, display: 80, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0.8 });
      expect(result.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should return green at exactly 60.0001%', () => {
      const state = { current: 61, maximum: 100, display: 61, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0.60001 });
      expect(result.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should return yellow when health percentage is between 30% and 60%', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0.5 });
      expect(result.color).toEqual({ r: 255, g: 200, b: 34, a: 1.0 });
    });

    it('should return yellow at exactly 30.0001%', () => {
      const state = { current: 31, maximum: 100, display: 31, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0.30001 });
      expect(result.color).toEqual({ r: 255, g: 200, b: 34, a: 1.0 });
    });

    it('should return red when health percentage is at or below 30%', () => {
      const state = { current: 10, maximum: 100, display: 10, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0.1 });
      expect(result.color).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
    });

    it('should return red at 0% health', () => {
      const state = { current: 0, maximum: 100, display: 0, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0 });
      expect(result.color).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
    });

    it('should return red at 30% exactly (exclusive boundary)', () => {
      const state = { current: 30, maximum: 100, display: 30, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0.3 });
      expect(result.color).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
    });

    it('should preserve other state properties', () => {
      const state = { current: 50, maximum: 100, display: 50, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 0.8 });
      expect(result.current).toBe(50);
      expect(result.maximum).toBe(100);
      expect(result.display).toBe(50);
      expect(result.visible).toBe(true);
      expect(result.isPulsing).toBe(false);
    });

    it('should return green at 100%', () => {
      const state = { current: 100, maximum: 100, display: 100, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 1 });
      expect(result.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should return green just above 60% boundary', () => {
      const state = { current: 60, maximum: 99, display: 60, visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
      const result = changeHealthBarColor(state, { healthPercentage: 60 / 99 });
      expect(result.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });
  });

  describe('getColorForHealth', () => {
    it('should return green for high health', () => {
      expect(getColorForHealth(0.9)).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should return yellow for medium health', () => {
      expect(getColorForHealth(0.5)).toEqual({ r: 255, g: 200, b: 34, a: 1.0 });
    });

    it('should return red for low health', () => {
      expect(getColorForHealth(0.1)).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
    });

    it('should return green at 100%', () => {
      expect(getColorForHealth(1)).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should return red at 0%', () => {
      expect(getColorForHealth(0)).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
    });

    it('should return green at 61%', () => {
      expect(getColorForHealth(0.61)).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should return yellow at 50%', () => {
      expect(getColorForHealth(0.5)).toEqual({ r: 255, g: 200, b: 34, a: 1.0 });
    });

    it('should return red at 29%', () => {
      expect(getColorForHealth(0.29)).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
    });
  });
});
