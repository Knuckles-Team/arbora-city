// GAME-AUDIO-R001 — Test: Audio initialization and buffer pool management
// T-001: Audio engine init returns error when Web Audio API unavailable

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  initAudio,
  getBuffer,
  getBufferPool,
  hasBuffer,
  getAudioContext,
  getMasterGain,
  getConfig,
} from '../../src/audio/init.ts';
import { DEFAULT_AUDIO_CONFIG, type AudioConfig } from '../../src/audio/types.ts';

describe('T-001: initAudio — Web Audio API availability', () => {
  let savedAudioContext: typeof globalThis.AudioContext;

  beforeEach(() => {
    savedAudioContext = globalThis.AudioContext;
  });

  afterEach(() => {
    globalThis.AudioContext = savedAudioContext;
  });

  it('should return ok:false when AudioContext is undefined', () => {
    (globalThis as any).AudioContext = undefined;
    const result = initAudio();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('Web Audio API not available');
    }
  });

  it('should return ok:false when AudioContext throws on creation', () => {
    // jsdom may or may not provide AudioContext. Either way, test that
    // initAudio handles a throwing constructor gracefully.
    const OriginalAudioContext = globalThis.AudioContext;
    (globalThis as any).AudioContext = class {
      constructor() { throw new Error('Boom'); }
      createGain() { throw new Error('Boom'); }
    } as any;

    const result = initAudio();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('Audio initialization failed');
    }

    (globalThis as any).AudioContext = OriginalAudioContext;
  });
});

describe('T-001: buffer pool', () => {
  it('getBuffer should return undefined for missing name', () => {
    expect(getBuffer('nonexistent')).toBeUndefined();
  });

  it('hasBuffer should return false for missing name', () => {
    expect(hasBuffer('nonexistent')).toBe(false);
  });

  it('getBufferPool should return array (possibly empty)', () => {
    const pool = getBufferPool();
    expect(Array.isArray(pool)).toBe(true);
  });

  it('getAudioContext should return null or AudioContext', () => {
    const ctx = getAudioContext();
    if (ctx) {
      expect(typeof ctx).toBe('object');
    } else {
      expect(ctx).toBeNull();
    }
  });

  it('getMasterGain should return null or GainNode', () => {
    const gain = getMasterGain();
    if (gain) {
      expect(typeof gain.gain).toBe('object');
    } else {
      expect(gain).toBeNull();
    }
  });

  it('should return default config values when not initialized', () => {
    const config = getConfig();
    expect(config.masterVolume).toBe(DEFAULT_AUDIO_CONFIG.masterVolume);
    expect(config.defaultAmbientVolume).toBe(DEFAULT_AUDIO_CONFIG.defaultAmbientVolume);
    expect(config.bufferPool).toEqual([]);
  });
});

describe('T-001: DEFAULT_AUDIO_CONFIG', () => {
  it('should have the correct default values', () => {
    expect(DEFAULT_AUDIO_CONFIG.masterVolume).toBe(1.0);
    expect(DEFAULT_AUDIO_CONFIG.defaultAmbientVolume).toBe(0.5);
    expect(DEFAULT_AUDIO_CONFIG.bufferPool).toEqual([]);
  });
});
