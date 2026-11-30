// spec: HEALTH-R002
// Health bar update tests
import { describe, it, expect } from 'vitest';
import { updateHealthBar, createHealthState } from '../../src/hud/health/update.ts';

describe('HEALTH-R002 — Health bar update', () => {
  describe('updateHealthBar', () => {
    it('should clamp value when newValue exceeds maximum', () => {
      const state = createHealthState(100);
      const result = updateHealthBar(state, { newValue: 150, maximum: 100 });
      expect(result.current).toBe(100);
      expect(result.maximum).toBe(100);
      expect(result.display).toBe(100);
    });

    it('should clamp value when newValue is negative', () => {
      const state = createHealthState(100);
      const result = updateHealthBar(state, { newValue: -10, maximum: 100 });
      expect(result.current).toBe(0);
      expect(result.maximum).toBe(100);
      expect(result.display).toBe(0);
    });

    it('should update to a valid value within range', () => {
      const state = createHealthState(100);
      const result = updateHealthBar(state, { newValue: 50, maximum: 100 });
      expect(result.current).toBe(50);
      expect(result.maximum).toBe(100);
      expect(result.display).toBe(50);
    });

    it('should update to maximum', () => {
      const state = createHealthState(100);
      const result = updateHealthBar(state, { newValue: 100, maximum: 100 });
      expect(result.current).toBe(100);
      expect(result.maximum).toBe(100);
      expect(result.display).toBe(100);
    });

    it('should update to zero', () => {
      const state = createHealthState(100);
      const result = updateHealthBar(state, { newValue: 0, maximum: 100 });
      expect(result.current).toBe(0);
      expect(result.maximum).toBe(100);
      expect(result.display).toBe(0);
    });

    it('should preserve other state properties via spread', () => {
      const state = createHealthState(100);
      state.visible = true;
      state.color = { r: 255, g: 0, b: 0, a: 1.0 };
      state.isPulsing = false;
      const result = updateHealthBar(state, { newValue: 75, maximum: 100 });
      expect(result.visible).toBe(true);
      expect(result.color).toEqual({ r: 255, g: 0, b: 0, a: 1.0 });
      expect(result.isPulsing).toBe(false);
    });
  });

  describe('createHealthState', () => {
    it('should initialize with maximum as current, maximum, and display', () => {
      const state = createHealthState(200);
      expect(state.current).toBe(200);
      expect(state.maximum).toBe(200);
      expect(state.display).toBe(200);
    });

    it('should have green color by default', () => {
      const state = createHealthState(100);
      expect(state.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    });

    it('should be visible by default', () => {
      const state = createHealthState(100);
      expect(state.visible).toBe(true);
    });

    it('should not be pulsing by default', () => {
      const state = createHealthState(100);
      expect(state.isPulsing).toBe(false);
    });

    it('should have zero decrease progress by default', () => {
      const state = createHealthState(100);
      expect(state.decreaseProgress).toBe(0);
    });

    it('should have zero pulsePhase by default', () => {
      const state = createHealthState(100);
      expect(state.pulsePhase).toBe(0);
    });

    it('should have healthBarUpdated false by default', () => {
      const state = createHealthState(100);
      expect(state.healthBarUpdated).toBe(false);
    });

    it('should work with any positive maximum value', () => {
      const state = createHealthState(1);
      expect(state.current).toBe(1);
      expect(state.maximum).toBe(1);
    });
  });
});
