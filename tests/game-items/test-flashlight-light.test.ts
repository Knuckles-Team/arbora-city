// spec: GAME-ITEMS-FLASHLIGHT-R002
import { describe, it, expect } from 'vitest';
import {
  createFlashlightLight, updateLight, isLightActive, getVisibilityRadius,
  LightSource,
} from '../../src/items/flashlight/light';
import type { FlashlightState } from '../../src/items/types';

function makeState(isOn: boolean, battery: number, radius: number): FlashlightState {
  return {
    itemId: 'flashlight_1',
    isOn,
    battery,
    drainRate: 5,
    rechargeRate: 2,
    lightRadius: radius,
  };
}

describe('GAME-ITEMS-FLASHLIGHT-R002 — Flashlight light source', () => {
  describe('createFlashlightLight', () => {
    it('should create a light source with correct properties', () => {
      const state = makeState(true, 100, 20);
      const light = createFlashlightLight({ x: 0, y: 0, z: 0 }, state, 0);
      expect(light.id).toBe('flashlight_flashlight_1');
      expect(light.color).toEqual({ r: 255, g: 255, b: 240 });
      expect(light.intensity).toBe(1.0);
      expect(light.radius).toBe(20);
      expect(light.isOn).toBe(true);
    });

    it('should create a dim light when off', () => {
      const state = makeState(false, 100, 20);
      const light = createFlashlightLight({ x: 0, y: 0, z: 0 }, state, 0);
      expect(light.intensity).toBe(0.0);
      expect(light.isOn).toBe(false);
    });

    it('should calculate direction from heading', () => {
      const state = makeState(true, 100, 20);
      const light = createFlashlightLight({ x: 0, y: 0, z: 0 }, state, 90);
      // heading 90 degrees: x = -sin(90°) = -1, y = cos(90°) = 0
      expect(light.direction.x).toBeCloseTo(-1, 5);
      expect(light.direction.y).toBeCloseTo(0, 5);
    });

    it('should handle zero heading', () => {
      const state = makeState(true, 100, 20);
      const light = createFlashlightLight({ x: 0, y: 0, z: 0 }, state, 0);
      // heading 0: x = -sin(0) = 0, y = cos(0) = 1
      expect(light.direction.x).toBeCloseTo(0, 5);
      expect(light.direction.y).toBeCloseTo(1, 5);
    });

    it('should use the provided position', () => {
      const state = makeState(true, 100, 20);
      const light = createFlashlightLight({ x: 10, y: 20, z: 5 }, state, 0);
      expect(light.position).toEqual({ x: 10, y: 20, z: 5 });
    });
  });

  describe('updateLight', () => {
    it('should update intensity based on flashlight state', () => {
      const light: LightSource = {
        id: 'flashlight_1', position: { x: 0, y: 0, z: 0 },
        color: { r: 255, g: 255, b: 240 }, intensity: 0, radius: 20,
        isOn: false, direction: { x: 0, y: 1, z: 0 },
      };
      const state = makeState(true, 100, 25);
      const updated = updateLight(light, state);
      expect(updated.intensity).toBe(1.0);
      expect(updated.isOn).toBe(true);
      expect(updated.radius).toBe(25);
    });

    it('should turn off light when flashlight is off', () => {
      const light: LightSource = {
        id: 'flashlight_1', position: { x: 0, y: 0, z: 0 },
        color: { r: 255, g: 255, b: 240 }, intensity: 1, radius: 20,
        isOn: true, direction: { x: 0, y: 1, z: 0 },
      };
      const state = makeState(false, 50, 20);
      const updated = updateLight(light, state);
      expect(updated.intensity).toBe(0.0);
      expect(updated.isOn).toBe(false);
    });

    it('should return a new light object', () => {
      const light: LightSource = {
        id: 'flashlight_1', position: { x: 0, y: 0, z: 0 },
        color: { r: 255, g: 255, b: 240 }, intensity: 1, radius: 20,
        isOn: true, direction: { x: 0, y: 1, z: 0 },
      };
      const updated = updateLight(light, makeState(true, 100, 20));
      expect(updated).not.toBe(light);
    });
  });

  describe('isLightActive', () => {
    it('should return true when on with positive intensity', () => {
      const light: LightSource = {
        id: 'f1', position: { x: 0, y: 0, z: 0 },
        color: { r: 255, g: 255, b: 240 }, intensity: 1, radius: 20,
        isOn: true, direction: { x: 0, y: 1, z: 0 },
      };
      expect(isLightActive(light)).toBe(true);
    });

    it('should return false when off', () => {
      const light: LightSource = {
        id: 'f1', position: { x: 0, y: 0, z: 0 },
        color: { r: 255, g: 255, b: 240 }, intensity: 1, radius: 20,
        isOn: false, direction: { x: 0, y: 1, z: 0 },
      };
      expect(isLightActive(light)).toBe(false);
    });

    it('should return false when zero intensity', () => {
      const light: LightSource = {
        id: 'f1', position: { x: 0, y: 0, z: 0 },
        color: { r: 255, g: 255, b: 240 }, intensity: 0, radius: 20,
        isOn: true, direction: { x: 0, y: 1, z: 0 },
      };
      expect(isLightActive(light)).toBe(false);
    });

    it('should return false when both off and zero intensity', () => {
      const light: LightSource = {
        id: 'f1', position: { x: 0, y: 0, z: 0 },
        color: { r: 255, g: 255, b: 240 }, intensity: 0, radius: 20,
        isOn: false, direction: { x: 0, y: 1, z: 0 },
      };
      expect(isLightActive(light)).toBe(false);
    });
  });

  describe('getVisibilityRadius', () => {
    it('should scale radius by battery percentage', () => {
      expect(getVisibilityRadius(makeState(true, 100, 20))).toBe(20);
      expect(getVisibilityRadius(makeState(true, 50, 20))).toBe(10);
      expect(getVisibilityRadius(makeState(true, 0, 20))).toBe(0);
    });

    it('should handle full battery', () => {
      expect(getVisibilityRadius(makeState(true, 100, 30))).toBe(30);
    });

    it('should handle partial battery', () => {
      expect(getVisibilityRadius(makeState(true, 75, 20))).toBe(15);
    });
  });
});
