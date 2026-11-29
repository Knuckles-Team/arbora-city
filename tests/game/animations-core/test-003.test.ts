// GAME-ANIMATIONS-CORE-T1003 — Test: Blend animations
// T-1003: Blend between animations

import { describe, it, expect, vi } from 'vitest';
import {
  playAnimation,
  startBlend,
  tickBlend,
  getBlendWeight,
  AnimationState,
  getAnimationState,
  clearAllStates,
} from '../../../src/game/animations/core/index.js';

describe('T-1003: startBlend', () => {
  it('should start a blend between animations', () => {
    clearAllStates();
    playAnimation('char-1', 'walk');
    const config = startBlend('char-1', 'run', 500);
    expect(config.fromAnimation).toBe('walk');
    expect(config.toAnimation).toBe('run');
    expect(config.durationMs).toBe(500);
    expect(config.weight).toBe(0);
  });

  it('should set state to blending', () => {
    clearAllStates();
    playAnimation('char-2', 'idle');
    startBlend('char-2', 'walk', 300);
    const state = getAnimationState('char-2');
    expect(state?.state).toBe(AnimationState.Blending);
  });
});

describe('T-1003: tickBlend', () => {
  it('should update blend weight over time', () => {
    clearAllStates();
    playAnimation('char-3', 'walk');
    startBlend('char-3', 'run', 1000);

    // Simulate time passing by mocking performance.now
    const originalNow = performance.now;
    vi.spyOn(performance, 'now').mockReturnValue(originalNow() + 250);

    const weight = tickBlend('char-3');
    expect(weight).toBeGreaterThan(0);
    expect(weight).toBeLessThan(1);

    vi.restoreAllMocks();
  });

  it('should complete blend when duration elapses', () => {
    clearAllStates();
    playAnimation('char-4', 'walk');
    startBlend('char-4', 'run', 100);

    const originalNow = performance.now;
    vi.spyOn(performance, 'now').mockReturnValue(originalNow() + 200);

    tickBlend('char-4');

    const weight = getBlendWeight('char-4');
    expect(weight).toBe(1);

    vi.restoreAllMocks();
  });
});

describe('T-1003: getBlendWeight', () => {
  it('should return current blend weight', () => {
    clearAllStates();
    playAnimation('char-5', 'walk');
    startBlend('char-5', 'run', 1000);
    expect(getBlendWeight('char-5')).toBe(0);
  });

  it('should return 1 when no blend is active', () => {
    clearAllStates();
    playAnimation('char-6', 'idle');
    expect(getBlendWeight('char-6')).toBe(1);
  });
});
