// GAME-ANIMATIONS-CORE-T1006 — Test: Track animation state
// T-1006: Track the current animation state of a character

import { describe, it, expect } from 'vitest';
import {
  playAnimation,
  setAnimationState,
  getAnimationState,
  getAllStates,
  isPlaying,
  AnimationState,
  clearAllStates,
} from '../../../src/game/animations/core/index.js';

describe('T-1006: setAnimationState', () => {
  it('should set a character state', () => {
    clearAllStates();
    playAnimation('char-1', 'walk');
    const state = getAnimationState('char-1');
    expect(state).toBeDefined();
    expect(state?.characterId).toBe('char-1');
    expect(state?.currentAnimation).toBe('walk');
    expect(state?.state).toBe(AnimationState.Playing);
  });

  it('should update existing state', () => {
    clearAllStates();
    playAnimation('char-2', 'walk');
    setAnimationState('char-2', 'run', AnimationState.Playing);
    const state = getAnimationState('char-2');
    expect(state?.currentAnimation).toBe('run');
  });
});

describe('T-1006: getAllStates', () => {
  it('should return all registered states', () => {
    clearAllStates();
    playAnimation('char-1', 'walk');
    playAnimation('char-2', 'run');
    const states = getAllStates();
    expect(states).toHaveLength(2);
  });

  it('should return empty array when no states', () => {
    clearAllStates();
    expect(getAllStates()).toHaveLength(0);
  });
});

describe('T-1006: isPlaying', () => {
  it('should return true for playing animation', () => {
    clearAllStates();
    playAnimation('char-3', 'jump');
    expect(isPlaying('char-3')).toBe(true);
  });

  it('should return false for non-playing animation', () => {
    clearAllStates();
    playAnimation('char-4', 'walk');
    setAnimationState('char-4', null, AnimationState.Stopped);
    expect(isPlaying('char-4')).toBe(false);
  });
});
