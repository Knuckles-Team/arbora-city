// GAME-ANIMATIONS-CHARACTER-T1001 — Test: Walk animation
// T-1001: Play walk animation based on movement direction

import { describe, it, expect } from 'vitest';
import { playWalk, stopWalk, isWalking } from '../../../src/game/animations/character/walk.js';

describe('T-1001: playWalk', () => {
  it('should play walk animation with direction', () => {
    const direction = { x: 1, z: 0, clone: () => ({ x: 1, z: 0, divideScalar: (v: number) => ({ x: 1/v, z: 0, clone: () => ({}) }) }) } as any;
    const result = playWalk('char-1', direction);
    expect(result).toBe(true);
  });

  it('should return false for zero direction', () => {
    const direction = { x: 0, z: 0, clone: () => ({ divideScalar: () => ({}) }) } as any;
    const result = playWalk('char-2', direction);
    expect(result).toBe(false);
  });
});

describe('T-1001: stopWalk', () => {
  it('should stop walk animation', () => {
    const direction = { x: 1, z: 0, clone: () => ({ divideScalar: () => ({}) }) } as any;
    playWalk('char-3', direction);
    stopWalk('char-3');
    // State should no longer be walk
    expect(isWalking('char-3')).toBe(false);
  });
});
