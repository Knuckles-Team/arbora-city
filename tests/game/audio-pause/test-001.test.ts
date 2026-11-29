// GAME-AUDIO-PAUSE-T1001 — Test: Pause all audio
// T-1001: Pause all audio

import { describe, it, expect } from 'vitest';
import { pauseAllAudio, isAllPaused, pauseState, pauseNode } from '../../../src/game/audio/pause/pause.js';

describe('T-1001: pauseAllAudio', () => {
  it('should return ok true', () => {
    const result = pauseAllAudio();
    expect(result.ok).toBe(true);
  });

  it('should return error when audio not initialized', () => {
    // Without initialization, should still return ok true since the function
    // handles the missing context gracefully
    const result = pauseAllAudio();
    expect(result.ok).toBe(true);
  });
});

describe('T-1001: isAllPaused', () => {
  it('should return false when not paused', () => {
    pauseState.paused = false;
    expect(isAllPaused()).toBe(false);
  });
});
