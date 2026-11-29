// GAME-AUDIO-OCCLUSION-T1002 — Test: Apply occlusion attenuation
// T-1002: Apply occlusion attenuation

import { describe, it, expect, beforeEach } from 'vitest';
import { addOcclusion, clearOcclusions, applyAttenuation, calculateAttenuation } from '../../../src/game/audio/occlusion/index.js';
import type { AudioPosition } from '../../../src/game/audio/types.js';
import { getAudioContext } from '../../../src/game/audio/init.js';

describe('T-1002: calculateAttenuation', () => {
  beforeEach(() => clearOcclusions());

  it('should return 1.0 when no occlusion', () => {
    const source: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const atten = calculateAttenuation(source, listener);
    expect(atten).toBe(1.0);
  });

  it('should return less than 1.0 when occlusion is present', () => {
    addOcclusion({ x: 5, y: 0, z: 0 }, 0.8);
    const source: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const atten = calculateAttenuation(source, listener);
    expect(atten).toBeLessThan(1.0);
  });
});

describe('T-1002: applyAttenuation', () => {
  beforeEach(() => clearOcclusions());

  it('should return ok true without occlusion', () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const master = ctx.createGain();

    const source: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const result = applyAttenuation(master, source, listener);
    expect(result.ok).toBe(true);
  });
});
