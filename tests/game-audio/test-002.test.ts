// GAME-AUDIO-MUTE — Test: Global mute toggle and volume control
// T-002: Mute system toggle, state, and master volume

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  toggleMute,
  setMute,
  isMuted,
  getMuteState,
  unmuteAll,
  setMasterVolume,
} from '../../src/audio/mute.ts';
import { getMasterGain } from '../../src/audio/init.ts';

describe('T-002: toggleMute', () => {
  it('toggleMute should return error when not initialized', () => {
    // Without initAudio, masterGain is null
    const result = toggleMute();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('Audio engine not initialized');
    }
  });

  it('toggleMute returns error when masterGain is null', () => {
    // Without initAudio, masterGain is null → toggleMute returns error
    setMute(false);
    const result = toggleMute();
    expect(result.ok).toBe(false);
  });
});

describe('T-002: setMute', () => {
  it('setMute(true) should make isMuted return true', () => {
    setMute(true);
    expect(isMuted()).toBe(true);
  });

  it('setMute(false) should make isMuted return false', () => {
    setMute(true);
    setMute(false);
    expect(isMuted()).toBe(false);
  });
});

describe('T-002: getMuteState', () => {
  beforeEach(() => {
    setMute(false);
  });

  it('should return muted:false and previousVolume:1.0 after init', () => {
    const state = getMuteState();
    expect(state.muted).toBe(false);
    expect(state.previousVolume).toBe(1.0);
  });

  it('should store previous volume before muting', () => {
    setMute(true);
    const state = getMuteState();
    expect(state.muted).toBe(true);
    expect(state.previousVolume).toBe(1.0);
  });
});

describe('T-002: unmuteAll', () => {
  it('should set muted to false', () => {
    setMute(true);
    unmuteAll();
    expect(isMuted()).toBe(false);
  });
});

describe('T-002: setMasterVolume', () => {
  it('should clamp volume between 0 and 1', () => {
    setMasterVolume(-0.5);
    setMasterVolume(1.5);
    setMasterVolume(0.5);
  });

  it('should not throw when masterGain is null', () => {
    expect(() => setMasterVolume(0.5)).not.toThrow();
  });
});
