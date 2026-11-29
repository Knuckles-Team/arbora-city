// GAME-RENDERING-MOTIONBLUR test — Intensity
// Test for GAME-RENDERING-MOTIONBLUR-R001

import { describe, it, expect } from 'vitest';
import { setMotionBlurIntensity, getMotionBlurIntensity, setMotionBlurIntensityRange, getMotionBlurIntensityConfig } from '../../../src/game/rendering/motion-blur/intensity.js';

describe('GAME-RENDERING-MOTIONBLUR-R001 — Intensity', () => {
  it('should set motion blur intensity', () => {
    setMotionBlurIntensity(0.7);
    expect(getMotionBlurIntensity()).toBe(0.7);
  });

  it('should return default intensity', () => {
    expect(getMotionBlurIntensity()).toBeDefined();
  });

  it('should clamp intensity to range', () => {
    setMotionBlurIntensity(2.0);
    const intensity = getMotionBlurIntensity();
    expect(intensity).toBeLessThanOrEqual(1.0);
  });

  it('should set intensity range', () => {
    setMotionBlurIntensityRange(0.1, 0.9);
    const config = getMotionBlurIntensityConfig();
    expect(config.minIntensity).toBe(0.1);
    expect(config.maxIntensity).toBe(0.9);
  });
});
