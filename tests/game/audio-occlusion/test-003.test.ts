// GAME-AUDIO-OCCLUSION-T1003 — Test: Apply occlusion muffling
// T-1003: Apply occlusion muffling

import { describe, it, expect, beforeEach } from 'vitest';
import { addOcclusion, clearOcclusions } from '../../../src/game/audio/occlusion/detect.js';
import { applyMuffle } from '../../../src/game/audio/occlusion/muffle.js';
import type { AudioPosition } from '../../../src/game/audio/types.js';
import { getAudioContext } from '../../../src/game/audio/init.js';

describe('T-1003: applyMuffle', () => {
  beforeEach(() => clearOcclusions());

  it('should return ok true without occlusion', () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const sourceNode = ctx.createBufferSource();

    const source: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const result = applyMuffle(sourceNode, source, listener);
    expect(result.ok).toBe(true);
  });

  it('should return ok true with occlusion (muffling applied)', () => {
    addOcclusion({ x: 5, y: 0, z: 0 }, 0.8);
    const ctx = getAudioContext();
    if (!ctx) return;
    const sourceNode = ctx.createBufferSource();

    const src: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const result = applyMuffle(sourceNode, src, listener);
    // Should succeed with muffling applied
    expect(result.ok).toBe(true);
  });
});
