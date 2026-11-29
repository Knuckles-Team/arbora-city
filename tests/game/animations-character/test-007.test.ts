// GAME-ANIMATIONS-CHARACTER-T1007 — Test: Aim animation
// T-1007: Play aim animation when the character aims a weapon

import { describe, it, expect } from 'vitest';
import { playAim, playHipFire, isAiming } from '../../../src/game/animations/character/aim.js';

describe('T-1007: playAim', () => {
  it('should play aim animation', () => {
    const result = playAim('char-1');
    expect(result).toBe(true);
  });
});

describe('T-1007: playHipFire', () => {
  it('should play hip fire animation', () => {
    const result = playHipFire('char-2');
    expect(result).toBe(true);
  });
});
