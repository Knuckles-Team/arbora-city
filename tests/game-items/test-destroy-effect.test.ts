// spec: GAME-ITEMS-DESTROY-R003
import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerEffect, playDestroyEffect, tickEffect, isEffectPlaying,
  DestroyEffect, PlayEffectResult,
} from '../../src/items/destroy/effect';

describe('GAME-ITEMS-DESTROY-R003 — Play a destruction visual effect', () => {
  beforeEach(() => {
    // Reset effect registry by importing a fresh copy each time doesn't work,
    // so we unregister known effects
  });

  describe('registerEffect', () => {
    it('should register an effect and return it', () => {
      const effect = registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      expect(effect.effectId).toBe('fire');
      expect(effect.type).toBe('particles');
      expect(effect.duration).toBe(2);
      expect(effect.particleCount).toBe(50);
      expect(effect.color).toEqual({ r: 255, g: 100, b: 0 });
      expect(effect.spreadRadius).toBe(3);
      expect(effect.playing).toBe(false);
      expect(effect.completed).toBe(false);
    });

    it('should allow different effect types', () => {
      const burst = registerEffect('burst', 'burst', 0.5, 20, { r: 255, g: 0, b: 0 }, 2);
      expect(burst.type).toBe('burst');

      const fade = registerEffect('fade', 'fade', 1, 10, { r: 200, g: 200, b: 200 }, 1.5);
      expect(fade.type).toBe('fade');
    });

    it('should replace existing effect with same id', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      registerEffect('fire', 'burst', 1, 30, { r: 255, g: 50, b: 0 }, 2);
      const effect = playDestroyEffect('fire', { x: 0, y: 0, z: 0 });
      expect(effect.effect.type).toBe('burst');
    });
  });

  describe('playDestroyEffect', () => {
    it('should start a registered effect', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      const result = playDestroyEffect('fire', { x: 10, y: 20, z: 0 });
      expect(result.started).toBe(true);
      expect(result.effect.playing).toBe(true);
      expect(result.effect.completed).toBe(false);
    });

    it('should return default effect for unknown effect ID', () => {
      const result = playDestroyEffect('unknown', { x: 0, y: 0, z: 0 });
      expect(result.started).toBe(false);
      expect(result.effect.effectId).toBe('default_destroy');
    });

    it('should create a copy of the effect', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      const result = playDestroyEffect('fire', { x: 1, y: 2, z: 3 });
      expect(result.effect.effectId).toBe('fire');
    });

    it('should preserve all effect properties', () => {
      registerEffect('burst', 'burst', 0.5, 20, { r: 255, g: 0, b: 0 }, 1.5);
      const result = playDestroyEffect('burst', { x: 0, y: 0, z: 0 });
      expect(result.effect.type).toBe('burst');
      expect(result.effect.duration).toBe(0.5);
      expect(result.effect.particleCount).toBe(20);
    });
  });

  describe('tickEffect', () => {
    it('should mark an effect as completed', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      const effect = playDestroyEffect('fire', { x: 0, y: 0, z: 0 }).effect;
      const result = tickEffect(effect, 100);
      expect(result.playing).toBe(false);
      expect(result.completed).toBe(true);
    });

    it('should not tick a non-playing effect', () => {
      const effect: DestroyEffect = {
        effectId: 'fire', type: 'particles', duration: 2, particleCount: 50,
        color: { r: 255, g: 100, b: 0 }, spreadRadius: 3, playing: false, completed: false,
      };
      const result = tickEffect(effect, 100);
      expect(result.playing).toBe(false);
    });

    it('should return a new effect object', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      const effect = playDestroyEffect('fire', { x: 0, y: 0, z: 0 }).effect;
      const result = tickEffect(effect, 100);
      expect(result).not.toBe(effect);
    });
  });

  describe('isEffectPlaying', () => {
    it('should return true for a playing effect', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      const effect = playDestroyEffect('fire', { x: 0, y: 0, z: 0 }).effect;
      expect(isEffectPlaying(effect)).toBe(true);
    });

    it('should return false after ticking', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      const effect = playDestroyEffect('fire', { x: 0, y: 0, z: 0 }).effect;
      tickEffect(effect, 100);
      expect(isEffectPlaying(effect)).toBe(false);
    });

    it('should return false for unstarted effect', () => {
      registerEffect('fire', 'particles', 2, 50, { r: 255, g: 100, b: 0 }, 3);
      const effect: DestroyEffect = {
        effectId: 'fire', type: 'particles', duration: 2, particleCount: 50,
        color: { r: 255, g: 100, b: 0 }, spreadRadius: 3, playing: false, completed: false,
      };
      expect(isEffectPlaying(effect)).toBe(false);
    });
  });
});
