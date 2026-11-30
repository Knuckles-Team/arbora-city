// spec: TONE-R002
import { describe, it, expect } from 'vitest';
import {
  adjustExposure,
  getExposure,
  applyExposure,
  applyExposureToBuffer,
  computeAverageLuminance,
  setTargetBrightness,
  getExposureConfig,
} from '../../src/rendering/tone/exposure.js';
import { resetExposureStore } from '../../src/rendering/tone/exposure.js';

describe('TONE-R002 — Exposure adjustment', () => {
  beforeEach(() => { resetExposureStore(); });
  it('should adjust exposure', () => {
    adjustExposure(2.0);
    expect(getExposure()).toBe(2.0);
  });

  it('should clamp exposure to min (0.01)', () => {
    adjustExposure(-1.0);
    expect(getExposure()).toBe(0.01);
  });

  it('should clamp exposure to max (10.0)', () => {
    adjustExposure(100.0);
    expect(getExposure()).toBe(10.0);
  });

  it('should apply exposure to a value', () => {
    adjustExposure(1.0);
    const result = applyExposure(1);
    expect(result).toBeCloseTo(2, 5);
  });

  it('should apply zero exposure', () => {
    adjustExposure(0);
    // ev is clamped to min (0.01), so result = 1 * 2^0.01 ≈ 1.007
    const result = applyExposure(1);
    expect(result).toBeCloseTo(1.007, 2);
  });

  it('should apply exposure to buffer', () => {
    const buffer = new Float32Array([1, 1, 1, 1]);
    adjustExposure(0);
    const result = applyExposureToBuffer(buffer);
    expect(result).toBeInstanceOf(Uint8Array);
    expect(result[0]).toBe(255);
  });

  it('should compute average luminance', () => {
    const buffer = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]);
    const lum = computeAverageLuminance(buffer);
    expect(lum).toBeGreaterThanOrEqual(0);
    expect(lum).toBeLessThanOrEqual(1);
  });

  it('should compute zero luminance', () => {
    const buffer = new Uint8Array([0, 0, 0, 255, 0, 0, 0, 255]);
    const lum = computeAverageLuminance(buffer);
    expect(lum).toBeCloseTo(0, 5);
  });

  it('should set target brightness', () => {
    setTargetBrightness(0.5);
    const config = getExposureConfig();
    expect(config.targetBrightness).toBe(0.5);
  });

  it('should clamp target brightness to [0, 1]', () => {
    setTargetBrightness(-0.5);
    expect(getExposureConfig().targetBrightness).toBe(0);
    setTargetBrightness(1.5);
    expect(getExposureConfig().targetBrightness).toBe(1);
  });

  it('should return exposure config', () => {
    adjustExposure(2.0);
    const config = getExposureConfig();
    expect(config.ev).toBe(2.0);
    expect(config.min).toBe(0.01);
    expect(config.max).toBe(10.0);
  });
});
