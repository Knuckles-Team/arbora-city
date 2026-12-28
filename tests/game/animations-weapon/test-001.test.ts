// spec: CITY-COMBAT-R010.1
// GAME-ANIMATIONS-WEAPON-T1001 — Test: Weapon sway
// T-1001: Animate weapon idle sway

import { describe, it, expect } from 'vitest';
import { calculateSway, getSwayParams } from '../../../src/game/animations/weapon/sway.js';
import { playAnimation, clearAllStates } from '../../../src/game/animations/core/index.js';

describe('T-1001: calculateSway', () => {
  it('should return sway values', () => {
    clearAllStates();
    playAnimation('char-1', 'walk');
    const sway = calculateSway('char-1', 0);
    expect(sway).toBeDefined();
    expect(typeof sway.x).toBe('number');
    expect(typeof sway.y).toBe('number');
  });

  it('should return non-zero sway for moving character', () => {
    clearAllStates();
    playAnimation('char-2', 'run');
    const sway = calculateSway('char-2', 1);
    // Moving should produce more sway than idle
    expect(Math.abs(sway.x) + Math.abs(sway.y)).toBeGreaterThan(0);
  });
});

describe('T-1001: getSwayParams', () => {
  it('should return sway parameters', () => {
    clearAllStates();
    playAnimation('char-3', 'idle');
    const params = getSwayParams('char-3');
    expect(params.breathFreq).toBe(0.3);
    expect(params.breathAmp).toBe(0.05);
    expect(params.moveFreq).toBe(0);
  });
});
