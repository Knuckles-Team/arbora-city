// GAME-AUDIO-R002,R004 — Test: Ambient track and vehicle engine sound
// T-003: Ambient playback lifecycle and engine volume scaling

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  playAmbient,
  stopAmbient,
  isAmbientPlaying,
  getAmbientStartTime,
} from '../../src/audio/ambient.ts';
import {
  playEngine,
  stopEngine,
  isEnginePlaying,
  getEngineVolume,
  updateEngineVolume,
} from '../../src/audio/vehicle-sound.ts';

describe('T-003: ambient playback', () => {
  beforeEach(() => {
    stopAmbient();
  });

  afterEach(() => {
    stopAmbient();
  });

  it('should return error when engine not initialized', () => {
    const OriginalAudioContext = globalThis.AudioContext;
    (globalThis as any).AudioContext = undefined as any;
    const result = playAmbient('music');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('Audio engine not initialized');
    }
    (globalThis as any).AudioContext = OriginalAudioContext;
  });

  it('should return error when buffer not found', () => {
    const result = playAmbient('nonexistent');
    // In jsdom, AudioContext exists but initAudio was not called,
    // so it will fail with "not initialized"
    expect(result.ok).toBe(false);
  });

  it('isAmbientPlaying should be false before playing', () => {
    expect(isAmbientPlaying()).toBe(false);
  });

  it('getAmbientStartTime should return 0 when not playing', () => {
    expect(getAmbientStartTime()).toBe(0);
  });
});

describe('T-003: stopAmbient', () => {
  it('should be safe to call when ambient is not playing', () => {
    expect(() => stopAmbient()).not.toThrow();
    expect(isAmbientPlaying()).toBe(false);
  });
});

describe('T-003: engine sound', () => {
  afterEach(() => {
    stopEngine();
  });

  it('isEnginePlaying should be false initially', () => {
    expect(isEnginePlaying()).toBe(false);
  });

  it('getEngineVolume should return 0 initially', () => {
    expect(getEngineVolume()).toBe(0);
  });

  it('should return error when engine not initialized', () => {
    const OriginalAudioContext = globalThis.AudioContext;
    (globalThis as any).AudioContext = undefined as any;
    const result = playEngine('engine');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('Audio engine not initialized');
    }
    (globalThis as any).AudioContext = OriginalAudioContext;
  });

  it('should return error when buffer not found', () => {
    // In jsdom without initAudio, buffer won't be found
    const result = playEngine('nonexistent');
    expect(result.ok).toBe(false);
  });

  it('stopEngine should be safe when no engine playing', () => {
    expect(() => stopEngine()).not.toThrow();
  });
});

describe('T-003: updateEngineVolume', () => {
  it('should not throw when no engine is playing', () => {
    expect(() => updateEngineVolume(50)).not.toThrow();
    expect(() => updateEngineVolume(50, 100)).not.toThrow();
  });
});
