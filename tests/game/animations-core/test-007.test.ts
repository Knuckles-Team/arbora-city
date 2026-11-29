// GAME-ANIMATIONS-CORE-T1007 — Test: Loop animation
// T-1007: Loop an animation

import { describe, it, expect } from 'vitest';
import {
  playAnimation,
  setLoopConfig,
  tickLoop,
  getLoopConfig,
  AnimationState,
  getAnimationState,
  clearAllStates,
} from '../../../src/game/animations/core/index.js';

describe('T-1007: setLoopConfig', () => {
  it('should set loop config for an animation', () => {
    setLoopConfig('run', { looping: true, duration: 0.8 });
    const config = getLoopConfig('run');
    expect(config.looping).toBe(true);
    expect(config.duration).toBe(0.8);
  });

  it('should return default for undefined animation', () => {
    const config = getLoopConfig('unknown');
    expect(config.looping).toBe(false);
  });
});

describe('T-1007: tickLoop', () => {
  it('should increment loop count at playhead 1', () => {
    clearAllStates();
    playAnimation('char-1', 'walk');
    setLoopConfig('walk', { looping: true, duration: 1.0 });

    tickLoop('char-1', 1.0);
    const state = getAnimationState('char-1');
    expect(state?.loops).toBe(1);
  });

  it('should not increment when not looping', () => {
    clearAllStates();
    playAnimation('char-2', 'jump');
    setLoopConfig('jump', { looping: false, duration: 0.5 });

    tickLoop('char-2', 1.0);
    const state = getAnimationState('char-2');
    expect(state?.loops).toBe(0);
  });

  it('should not increment when playhead < 1', () => {
    clearAllStates();
    playAnimation('char-3', 'run');
    setLoopConfig('run', { looping: true, duration: 0.8 });

    tickLoop('char-3', 0.5);
    const state = getAnimationState('char-3');
    expect(state?.loops).toBe(0);
  });

  it('should stop looping when remainingLoops reaches 0', () => {
    clearAllStates();
    playAnimation('char-4', 'fire');
    setLoopConfig('fire', { looping: true, remainingLoops: 2, duration: 0.3 });

    tickLoop('char-4', 1.0); // 1st loop
    tickLoop('char-4', 1.0); // 2nd loop — should stop

    const state = getAnimationState('char-4');
    expect(state?.state).toBe(AnimationState.Stopped);
  });
});
