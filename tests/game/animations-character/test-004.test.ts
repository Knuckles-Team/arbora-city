// GAME-ANIMATIONS-CHARACTER-T1004 — Test: Crouch animation
// T-1004: Play crouch animation when the character crouches

import { describe, it, expect } from 'vitest';
import { playCrouch, playStand, isCrouching } from '../../../src/game/animations/character/crouch.js';

describe('T-1004: playCrouch', () => {
  it('should play crouch animation', () => {
    const result = playCrouch('char-1');
    expect(result).toBe(true);
  });
});

describe('T-1004: playStand', () => {
  it('should play stand animation from crouch', () => {
    const result = playStand('char-2');
    expect(result).toBe(true);
  });
});
