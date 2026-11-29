// GAME-AUDIO-OCCLUSION-T1001 — Test: Detect occlusion
// T-1001: Detect occlusion between sound and listener

import { describe, it, expect, beforeEach } from 'vitest';
import { addOcclusion, detectOcclusion, clearOcclusions } from '../../../src/game/audio/occlusion/detect.js';
import type { AudioPosition } from '../../../src/game/audio/types.js';

describe('T-1001: detectOcclusion', () => {
  beforeEach(() => clearOcclusions());

  it('should return null when no occlusion', () => {
    const source: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const result = detectOcclusion(source, listener);
    expect(result).toBeNull();
  });

  it('should detect occlusion when surface is present', () => {
    addOcclusion({ x: 5, y: 0, z: 0 }, 0.8);
    const source: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const result = detectOcclusion(source, listener);
    expect(result).not.toBeNull();
    expect(result?.occlusion).toBe(0.8);
    expect(result?.blocking).toBe(true);
  });

  it('should return distance in hit', () => {
    addOcclusion({ x: 5, y: 0, z: 0 }, 0.5);
    const source: AudioPosition = { x: 0, y: 0, z: 0 };
    const listener: AudioPosition = { x: 10, y: 0, z: 0 };
    const result = detectOcclusion(source, listener);
    expect(result?.distance).toBeGreaterThan(0);
  });
});
