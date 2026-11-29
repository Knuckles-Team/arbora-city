// GAME-AUDIO-REVERB-T1002 — Test: Apply reverb to sound
// T-1002: Apply reverb to sound

import { describe, it, expect, beforeEach } from 'vitest';
import { initReverbTypes, applyReverb, removeReverb } from '../../../src/game/audio/reverb/apply.js';
import { getAudioContext } from '../../../src/game/audio/init.js';

describe('T-1002: applyReverb', () => {
  beforeEach(() => initReverbTypes());

  it('should return error without audio context', () => {
    const result = applyReverb({ connect: () => {} } as AudioNode, 'test', 'room');
    expect(result.ok).toBe(false);
  });

  it('should return error for unknown reverb type', () => {
    const result = applyReverb({ connect: () => {} } as AudioNode, 'test', 'nonexistent');
    expect(result.ok).toBe(false);
  });
});

describe('T-1002: removeReverb', () => {
  it('should remove reverb without error', () => {
    removeReverb('nonexistent');
    expect(true).toBe(true);
  });
});
