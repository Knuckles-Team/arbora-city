// GAME-ANIMATIONS-CHARACTER-T1006 — Test: Prone animation
// T-1006: Play prone animation when the character goes prone

import { describe, it, expect } from 'vitest';
import { playProne, playStandProne, isProne } from '../../../src/game/animations/character/prone.js';

describe('T-1006: playProne', () => {
  it('should play prone animation', () => {
    const result = playProne('char-1');
    expect(result).toBe(true);
  });
});

describe('T-1006: playStandProne', () => {
  it('should play stand animation from prone', () => {
    const result = playStandProne('char-2');
    expect(result).toBe(true);
  });
});
