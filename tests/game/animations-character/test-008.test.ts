// GAME-ANIMATIONS-CHARACTER-T1008 — Test: Interact animation
// T-1008: Play interact animation when the character interacts

import { describe, it, expect } from 'vitest';
import { playInteract, isInteracting } from '../../../src/game/animations/character/interact.js';

describe('T-1008: playInteract', () => {
  it('should play interact animation', () => {
    const result = playInteract('char-1', 'open_door');
    expect(result).toBe(true);
  });

  it('should use default interaction name', () => {
    const result = playInteract('char-2');
    expect(result).toBe(true);
  });
});
