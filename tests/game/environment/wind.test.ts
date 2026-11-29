import { describe, it, expect } from 'vitest';
import { WindManager, WindDirection } from '../../../src/game/environment/wind/wind';

describe('GAME-ENVIRONMENT-WIND-R001 — Wind strength', () => {
  it('should set wind strength', () => {
    const manager = new WindManager();
    manager.setStrength(0.5);
    expect(manager.getState().strength).toBe(0.5);
  });

  it('should clamp strength to 0-1', () => {
    const manager = new WindManager();
    manager.setStrength(-0.5);
    expect(manager.getState().strength).toBe(0);
    manager.setStrength(1.5);
    expect(manager.getState().strength).toBe(1);
  });

  it('should fluctuate wind strength', () => {
    const manager = new WindManager();
    manager.setStrength(0.5);
    for (let i = 0; i < 10; i++) {
      manager.tick();
    }
    expect(manager.getState().strength).toBeGreaterThanOrEqual(0);
    expect(manager.getState().strength).toBeLessThanOrEqual(1);
  });
});

describe('GAME-ENVIRONMENT-WIND-R002 — Wind visuals', () => {
  it('should animate wind visuals', () => {
    const manager = new WindManager();
    manager.setStrength(1);
    const visuals = manager.animateVisuals(5);
    expect(visuals.length).toBe(5);
    for (const v of visuals) {
      expect(v.amplitude).toBeGreaterThan(0);
    }
  });
});

describe('GAME-ENVIRONMENT-WIND-R003 — Wind audio', () => {
  it('should play wind audio', () => {
    const manager = new WindManager();
    manager.setStrength(1);
    const volume = manager.playAudio();
    expect(volume).toBeGreaterThan(0);
    expect(volume).toBeLessThanOrEqual(1);
  });

  it('should scale volume with strength', () => {
    const manager = new WindManager();
    manager.setStrength(0.5);
    manager.playAudio();
    expect(manager.getAudioVolume()).toBe(0.4);
  });
});

describe('GAME-ENVIRONMENT-WIND-R004 — Wind physics', () => {
  it('should apply wind force', () => {
    const manager = new WindManager();
    manager.setStrength(1);
    const effect = manager.applyPhysics(1);
    expect(effect.force).toBeGreaterThan(0);
    expect(effect.velocityChange).toBeGreaterThan(0);
  });

  it('should affect lighter objects more', () => {
    const manager = new WindManager();
    manager.setStrength(1);
    const heavy = manager.applyPhysics(10);
    const light = manager.applyPhysics(1);
    expect(heavy.velocityChange).toBeLessThan(light.velocityChange);
  });
});
