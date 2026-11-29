// GAME-AUDIO-REVERB-T1001 — Test: Define reverb types
// T-1001: Define reverb types

import { describe, it, expect, beforeEach } from 'vitest';
import {
  initReverbTypes,
  defineReverbType,
  getReverbType,
  getAllReverbTypes,
  hasReverbType,
} from '../../../src/game/audio/reverb/define.js';

describe('T-1001: initReverbTypes', () => {
  it('should initialize built-in reverb types', () => {
    initReverbTypes();
    expect(hasReverbType('room')).toBe(true);
    expect(hasReverbType('hall')).toBe(true);
    expect(hasReverbType('cave')).toBe(true);
    expect(hasReverbType('chamber')).toBe(true);
    expect(hasReverbType('outdoor')).toBe(true);
  });
});

describe('T-1001: defineReverbType', () => {
  it('should define a custom reverb type', () => {
    defineReverbType('custom', {
      name: 'custom',
      decayTime: 2.0,
      preDelay: 0.02,
      damping: 0.5,
      wet: 0.4,
      dry: 1.0,
      width: 1.0,
    });
    expect(hasReverbType('custom')).toBe(true);
  });
});

describe('T-1001: getReverbType', () => {
  it('should return the reverb type', () => {
    initReverbTypes();
    const room = getReverbType('room');
    expect(room).toBeDefined();
    expect(room?.name).toBe('room');
    expect(room?.decayTime).toBe(0.8);
  });

  it('should return undefined for unknown type', () => {
    expect(getReverbType('nonexistent')).toBeUndefined();
  });
});

describe('T-1001: getAllReverbTypes', () => {
  it('should return all registered types', () => {
    initReverbTypes();
    const types = getAllReverbTypes();
    expect(types.length).toBeGreaterThanOrEqual(5);
  });
});
