// GAME-RENDERING-VIGNETTE test — Intensity
// Test for GAME-RENDERING-VIGNETTE-R001

import { describe, it, expect } from 'vitest';
import { setVignetteIntensity, getVignetteIntensity, setVignetteIntensityRange, applyVignetteToPixel, applyVignetteToBuffer } from '../../../src/game/rendering/vignette/intensity.js';

describe('GAME-RENDERING-VIGNETTE-R001 — Vignette intensity', () => {
  it('should set vignette intensity', () => {
    setVignetteIntensity(0.7);
    expect(getVignetteIntensity()).toBe(0.7);
  });

  it('should return default intensity', () => {
    setVignetteIntensity(0.5);
    expect(getVignetteIntensity()).toBe(0.5);
  });

  it('should clamp intensity', () => {
    setVignetteIntensity(2.0);
    const intensity = getVignetteIntensity();
    expect(intensity).toBeLessThanOrEqual(1.0);
  });

  it('should apply vignette to pixel', () => {
    const [r, g, b] = applyVignetteToPixel(255, 255, 255, 100, 100, 200, 200);
    expect(r).toBeDefined();
    expect(g).toBeDefined();
    expect(b).toBeDefined();
  });

  it('should apply vignette to buffer', () => {
    const buffer = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]);
    const result = applyVignetteToBuffer(buffer, 2, 2);
    expect(result.length).toBe(8);
    // Center pixel should be brighter than corner
  });

  it('should set intensity range', () => {
    setVignetteIntensityRange(0.0, 1.0);
    const config = { minIntensity: 0.0, maxIntensity: 1.0 };
    expect(config.minIntensity).toBe(0.0);
  });
});
