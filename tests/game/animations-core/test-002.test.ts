// GAME-ANIMATIONS-CORE-T1002 — Test: Stop animation
// T-1002: Stop an animation

import { describe, it, expect } from 'vitest';
import {
  playAnimation,
  playAnimationAt,
  stopAnimation,
  stopAnimationAtEnd,
  AnimationState,
  getAnimationState,
  clearAllStates,
} from '../../../src/game/animations/core/index.js';

describe('T-1002: stopAnimation', () => {
  it('should stop a playing animation', () => {
    clearAllStates();
    playAnimation('char-1', 'run');
    const result = stopAnimation('char-1');
    expect(result).toBe(true);
    const state = getAnimationState('char-1');
    expect(state?.state).toBe(AnimationState.Stopped);
    expect(state?.currentAnimation).toBeNull();
  });

  it('should clear the animation name', () => {
    clearAllStates();
    playAnimation('char-2', 'jump');
    stopAnimation('char-2');
    const state = getAnimationState('char-2');
    expect(state?.currentAnimation).toBeNull();
  });
});

describe('T-1002: stopAnimationAtEnd', () => {
  it('should stop and set playhead to 0 by default', () => {
    clearAllStates();
    playAnimationAt('char-3', 'walk', 0.5);
    stopAnimationAtEnd('char-3', false);
    const state = getAnimationState('char-3');
    expect(state?.playhead).toBe(0);
  });

  it('should stop and set playhead to 1 when skipToEnd is true', () => {
    clearAllStates();
    playAnimationAt('char-4', 'walk', 0.5);
    stopAnimationAtEnd('char-4', true);
    const state = getAnimationState('char-4');
    expect(state?.playhead).toBe(1);
  });
});
