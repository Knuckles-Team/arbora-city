// spec: CITY-COMBAT-R010.8
// GAME-ANIMATIONS-WEAPON-T1008 — Test: Blend reload per weapon
// T-1008: Blend reload per weapon

import { describe, it, expect } from 'vitest';
import { getReloadConfig, blendReload, tickReload } from '../../../src/game/animations/weapon/blend.js';
import { playAnimation, clearAllStates } from '../../../src/game/animations/core/index.js';

describe('T-1008: getReloadConfig', () => {
  it('should return pistol config by default', () => {
    const config = getReloadConfig('unknown');
    expect(config.type).toBe('pistol');
    expect(config.duration).toBe(1.2);
  });

  it('should return correct config for known types', () => {
    const rifleConfig = getReloadConfig('rifle');
    expect(rifleConfig.type).toBe('rifle');
    expect(rifleConfig.duration).toBe(2.5);

    const sniperConfig = getReloadConfig('sniper');
    expect(sniperConfig.type).toBe('sniper');
    expect(sniperConfig.duration).toBe(3.0);
  });
});

describe('T-1008: blendReload', () => {
  it('should return a blend value', () => {
    const value = blendReload('pistol', 0.5);
    expect(typeof value).toBe('number');
  });
});

describe('T-1008: tickReload', () => {
  it('should update playhead based on elapsed time', () => {
    clearAllStates();
    playAnimation('char-1', 'reload_pistol');
    const playhead = tickReload('char-1', 'pistol', 1.3);
    expect(playhead).toBeLessThanOrEqual(1);
  });
});
