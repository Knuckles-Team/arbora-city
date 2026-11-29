// GAME-ANIMATIONS-CORE-T1008 — Test: Fade animation
// T-1008: Fade an animation in or out

import { describe, it, expect, vi } from 'vitest';
import {
  playAnimation,
  startFade,
  tickFade,
  cancelFade,
  isFading,
  AnimationState,
  getAnimationState,
  clearAllStates,
} from '../../../src/game/animations/core/index.js';

describe('T-1008: startFade', () => {
  it('should start a fade-in', () => {
    clearAllStates();
    playAnimation('char-1', 'walk');
    const config = startFade('char-1', 'in', 500);
    expect(config.targetWeight).toBe(1);
    expect(config.durationMs).toBe(500);
  });

  it('should start a fade-out', () => {
    clearAllStates();
    playAnimation('char-2', 'walk');
    const config = startFade('char-2', 'out', 300);
    expect(config.targetWeight).toBe(0);
    expect(config.durationMs).toBe(300);
  });

  it('should set state to blending', () => {
    clearAllStates();
    playAnimation('char-3', 'run');
    startFade('char-3', 'in', 200);
    const state = getAnimationState('char-3');
    expect(state?.state).toBe(AnimationState.Blending);
  });
});

describe('T-1008: tickFade', () => {
  it('should interpolate blend weight', () => {
    clearAllStates();
    playAnimation('char-4', 'walk');
    startFade('char-4', 'out', 1000);

    // Simulate time passing by mocking performance.now
    const originalNow = performance.now;
    vi.spyOn(performance, 'now').mockReturnValue(originalNow() + 250);

    const weight = tickFade('char-4');
    expect(weight).toBeGreaterThan(0);
    expect(weight).toBeLessThan(1);

    vi.restoreAllMocks();
  });

  it('should complete fade at duration', () => {
    clearAllStates();
    playAnimation('char-5', 'walk');
    startFade('char-5', 'out', 100);

    const originalNow = performance.now;
    vi.spyOn(performance, 'now').mockReturnValue(originalNow() + 200);

    tickFade('char-5');

    const state = getAnimationState('char-5');
    expect(state?.state).toBe(AnimationState.Stopped);
    expect(state?.state).not.toBe(AnimationState.Blending);

    vi.restoreAllMocks();
  });
});

describe('T-1008: cancelFade', () => {
  it('should cancel an active fade', () => {
    clearAllStates();
    playAnimation('char-6', 'walk');
    startFade('char-6', 'out', 500);
    expect(isFading('char-6')).toBe(true);

    cancelFade('char-6');
    expect(isFading('char-6')).toBe(false);
  });
});
