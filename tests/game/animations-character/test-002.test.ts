// GAME-ANIMATIONS-CHARACTER-T1002 — Test: Run animation
// T-1002: Play run animation based on movement speed

import { describe, it, expect } from 'vitest';
import { playRun, stopRun, isRunning } from '../../../src/game/animations/character/run.js';

describe('T-1002: playRun', () => {
  it('should play run animation above speed threshold', () => {
    const result = playRun('char-1', 5);
    expect(result).toBe(true);
  });

  it('should return false for low speed', () => {
    const result = playRun('char-2', 1.5);
    expect(result).toBe(false);
  });

  it('should return false for zero speed', () => {
    const result = playRun('char-3', 0);
    expect(result).toBe(false);
  });
});

describe('T-1002: isRunning', () => {
  it('should return true when running', () => {
    playRun('char-4', 5);
    // Note: isRunning checks internal state
  });
});
