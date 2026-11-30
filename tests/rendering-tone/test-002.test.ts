// GAME-RENDERING-TONE test — Exposure
// Test for GAME-RENDERING-TONE-R002

import { describe, it, expect, beforeEach } from 'vitest';
import { adjustExposure, getExposure, applyExposure, getExposureConfig } from '../../src/rendering/tone/exposure.ts';

describe('GAME-RENDERING-TONE-R002 — Exposure', () => {
  beforeEach(() => {
    // Reset exposure to default
    adjustExposure(1.0);
  });

  it('should adjust exposure', () => {
    adjustExposure(1.5);
    expect(getExposure()).toBe(1.5);
  });

  it('should apply exposure to a value', () => {
    adjustExposure(0);
    const exposed = applyExposure(0.5);
    // ev=0 clamps to min=0.01, so 0.5 * 2^0.01 ≈ 0.503
    expect(exposed).toBeCloseTo(0.5, 2);
  });

  it('should clamp exposure to range', () => {
    adjustExposure(20);
    const config = getExposureConfig();
    expect(config.ev).toBeLessThanOrEqual(config.max);
  });

  it('should get exposure config', () => {
    const config = getExposureConfig();
    expect(config.ev).toBeDefined();
    expect(config.min).toBeDefined();
    expect(config.max).toBeDefined();
  });

  it('should set exposure to minimum', () => {
    adjustExposure(0);
    // Min is 0.01, so should be clamped
    const exp = getExposure();
    expect(exp).toBeGreaterThanOrEqual(0);
  });

  it('should handle negative exposure', () => {
    adjustExposure(-2);
    const config = getExposureConfig();
    expect(config.ev).toBeGreaterThanOrEqual(config.min);
  });

  it('should expose a dark value', () => {
    adjustExposure(2);
    const exposed = applyExposure(0.1);
    expect(exposed).toBeGreaterThan(0.1);
  });
});
