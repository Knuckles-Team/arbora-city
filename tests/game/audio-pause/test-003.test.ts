// GAME-AUDIO-PAUSE-T1003 — Test: Track pause state
// T-1003: Track the audio pause state

import { describe, it, expect } from 'vitest';
import { getPauseState, setPauseState, togglePauseState } from '../../../src/game/audio/pause/state.js';
import { pauseState } from '../../../src/game/audio/pause/pause.js';

describe('T-1003: getPauseState', () => {
  it('should return the current pause state', () => {
    pauseState.paused = true;
    expect(getPauseState()).toBe(true);

    pauseState.paused = false;
    expect(getPauseState()).toBe(false);
  });
});

describe('T-1003: setPauseState', () => {
  it('should set the pause state', () => {
    setPauseState(true);
    expect(getPauseState()).toBe(true);

    setPauseState(false);
    expect(getPauseState()).toBe(false);
  });
});

describe('T-1003: togglePauseState', () => {
  it('should toggle the pause state', () => {
    setPauseState(false);
    const toggled = togglePauseState();
    expect(toggled).toBe(true);
    expect(getPauseState()).toBe(true);

    const toggled2 = togglePauseState();
    expect(toggled2).toBe(false);
    expect(getPauseState()).toBe(false);
  });
});
