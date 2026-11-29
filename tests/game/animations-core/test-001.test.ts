// GAME-ANIMATIONS-CORE-T1001 — Test: Play animation
// T-1001: Play an animation

import { describe, it, expect } from 'vitest';
import {
  playAnimation,
  playAnimationAt,
  AnimationState,
  getAnimationState,
  stopAnimation,
  clearAllStates,
} from '../../../src/game/animations/core/index.js';

describe('T-1001: playAnimation', () => {
  it('should play an animation on a character', () => {
    const result = playAnimation('char-1', 'walk');
    expect(result).toBe(true);
  });

  it('should set animation state to playing', () => {
    clearAllStates();
    playAnimation('char-2', 'run');
    const state = getAnimationState('char-2');
    expect(state?.state).toBe(AnimationState.Playing);
    expect(state?.currentAnimation).toBe('run');
  });

  it('should return false for empty animation', () => {
    clearAllStates();
    const result = playAnimation('char-3', '');
    expect(result).toBe(false);
  });

  it('should return false for null animation', () => {
    clearAllStates();
    const result = playAnimation('char-4', '');
    expect(result).toBe(false);
  });
});

describe('T-1001: playAnimationAt', () => {
  it('should play an animation at a specific playhead position', () => {
    clearAllStates();
    const result = playAnimationAt('char-5', 'jump', 0.5);
    expect(result).toBe(true);
    const state = getAnimationState('char-5');
    expect(state?.playhead).toBe(0.5);
  });

  it('should return false for playhead > 1', () => {
    clearAllStates();
    const result = playAnimationAt('char-6', 'run', 1.5);
    expect(result).toBe(false);
  });

  it('should return false for negative playhead', () => {
    clearAllStates();
    const result = playAnimationAt('char-7', 'walk', -0.1);
    expect(result).toBe(false);
  });
});

describe('T-1001: stopAnimation', () => {
  it('should stop a playing animation', () => {
    clearAllStates();
    playAnimation('char-8', 'walk');
    const stopped = stopAnimation('char-8');
    expect(stopped).toBe(true);
    const state = getAnimationState('char-8');
    expect(state?.state).toBe(AnimationState.Stopped);
  });
});
