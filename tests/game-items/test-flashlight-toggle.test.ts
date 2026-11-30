// spec: GAME-ITEMS-FLASHLIGHT-R001
import { describe, it, expect } from 'vitest';
import {
  toggleFlashlight, forceOn, forceOff, getBatteryPercent, canUse,
  ToggleResult,
} from '../../src/items/flashlight/toggle';
import type { FlashlightState } from '../../src/items/types';

function makeState(isOn: boolean, battery: number): FlashlightState {
  return {
    itemId: 'flashlight_1',
    isOn,
    battery,
    drainRate: 5,
    rechargeRate: 2,
    lightRadius: 20,
  };
}

describe('GAME-ITEMS-FLASHLIGHT-R001 — Toggle flashlight', () => {
  describe('toggleFlashlight', () => {
    it('should turn on the flashlight when off with battery', () => {
      const state = makeState(false, 50);
      const result = toggleFlashlight(state);
      expect(result.newState.isOn).toBe(true);
      expect(result.wasOn).toBe(false);
      expect(result.wasOff).toBe(true);
    });

    it('should turn off the flashlight when on', () => {
      const state = makeState(true, 50);
      const result = toggleFlashlight(state);
      expect(result.newState.isOn).toBe(false);
      expect(result.wasOn).toBe(true);
      expect(result.wasOff).toBe(false);
    });

    it('should not turn on when battery is depleted', () => {
      const state = makeState(false, 0);
      const result = toggleFlashlight(state);
      expect(result.newState.isOn).toBe(false);
      expect(result.wasOn).toBe(false);
      expect(result.wasOff).toBe(true);
      expect(result.reason).toContain('Battery depleted');
    });

    it('should not change state when battery is zero and already on', () => {
      const state = makeState(true, 0);
      const result = toggleFlashlight(state);
      expect(result.newState.isOn).toBe(false);
    });

    it('should not create a new object when battery depleted prevents turning on', () => {
      const state = makeState(false, 0);
      const result = toggleFlashlight(state);
      expect(result.newState).toBe(state);
    });

    it('should create a new object when toggling on', () => {
      const state = makeState(false, 50);
      const result = toggleFlashlight(state);
      expect(result.newState).not.toBe(state);
    });

    it('should not modify original state', () => {
      const state = makeState(false, 50);
      toggleFlashlight(state);
      expect(state.isOn).toBe(false);
    });

    it('should handle battery at exactly zero', () => {
      const state = makeState(false, 0);
      const result = toggleFlashlight(state);
      expect(result.reason).toBeDefined();
    });
  });

  describe('forceOn', () => {
    it('should force turn on regardless of battery', () => {
      const state = makeState(false, 0);
      const result = forceOn(state);
      expect(result.isOn).toBe(true);
    });

    it('should preserve other state properties', () => {
      const state = makeState(false, 50);
      const result = forceOn(state);
      expect(result.battery).toBe(50);
      expect(result.lightRadius).toBe(20);
    });
  });

  describe('forceOff', () => {
    it('should force turn off', () => {
      const state = makeState(true, 50);
      const result = forceOff(state);
      expect(result.isOn).toBe(false);
    });

    it('should preserve other state properties', () => {
      const state = makeState(true, 50);
      const result = forceOff(state);
      expect(result.battery).toBe(50);
    });
  });

  describe('getBatteryPercent', () => {
    it('should return the battery value rounded', () => {
      expect(getBatteryPercent(makeState(false, 75))).toBe(75);
      expect(getBatteryPercent(makeState(false, 100))).toBe(100);
    });

    it('should round to nearest integer', () => {
      const state: FlashlightState = {
        itemId: 'test', isOn: false, battery: 75.4, drainRate: 5, rechargeRate: 2, lightRadius: 20,
      };
      expect(getBatteryPercent(state)).toBe(75);
    });
  });

  describe('canUse', () => {
    it('should return true when on', () => {
      expect(canUse(makeState(true, 0))).toBe(true);
    });

    it('should return true when has battery', () => {
      expect(canUse(makeState(false, 10))).toBe(true);
    });

    it('should return false when off and no battery', () => {
      expect(canUse(makeState(false, 0))).toBe(false);
    });
  });
});
