// spec: VIGNETTE-R001
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  setVignetteIntensity,
  getVignetteIntensity,
  setVignetteIntensityRange,
  getVignetteIntensityConfig,
  applyVignetteToPixel,
  applyVignetteToBuffer,
  VignetteIntensityConfig,
} from '../../src/rendering/vignette/intensity.js';

describe('VIGNETTE-R001 — Vignette intensity', () => {
  it('should set vignette intensity', () => {
    setVignetteIntensity(0.7);
    expect(getVignetteIntensity()).toBe(0.7);
  });

  it('should clamp intensity to max (1.0)', () => {
    setVignetteIntensity(2.0);
    expect(getVignetteIntensity()).toBe(1.0);
  });

  it('should clamp intensity to min (0)', () => {
    setVignetteIntensity(-0.5);
    expect(getVignetteIntensity()).toBe(0);
  });

  it('should return intensity from config', () => {
    setVignetteIntensity(0.5);
    const config = getVignetteIntensityConfig();
    expect(config.intensity).toBe(0.5);
    expect(config.minIntensity).toBe(0);
    expect(config.maxIntensity).toBe(1.0);
  });

  it('should return config copy', () => {
    setVignetteIntensity(0.5);
    const config = getVignetteIntensityConfig();
    config.intensity = 999;
    expect(getVignetteIntensity()).toBe(0.5);
  });

  it('should set intensity range', () => {
    setVignetteIntensityRange(0.2, 0.8);
    const config = getVignetteIntensityConfig();
    expect(config.minIntensity).toBe(0.2);
    expect(config.maxIntensity).toBe(0.8);
  });

  it('should clamp intensity to new range', () => {
    setVignetteIntensity(0.7);
    setVignetteIntensityRange(0, 0.5);
    expect(getVignetteIntensity()).toBe(0.5);
  });

  it('should apply vignette to pixel at center', () => {
    const [r, g, b] = applyVignetteToPixel(200, 150, 100, 100, 100, 200, 200);
    expect(r).toBeCloseTo(200, 0);
    expect(g).toBeCloseTo(150, 0);
    expect(b).toBeCloseTo(100, 0);
  });

  it('should darken pixel at corner', () => {
    setVignetteIntensity(1.0);
    const [r, g, b] = applyVignetteToPixel(255, 255, 255, 0, 0, 200, 200);
    expect(r).toBe(0);
    expect(g).toBe(0);
    expect(b).toBe(0);
  });

  it('should not modify pixel with zero intensity', () => {
    setVignetteIntensity(0);
    const [r, g, b] = applyVignetteToPixel(200, 150, 100, 50, 50, 200, 200);
    expect(r).toBe(200);
    expect(g).toBe(150);
    expect(b).toBe(100);
  });

  it('should apply vignette to buffer', () => {
    setVignetteIntensity(0.5);
    const buffer = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]);
    const result = applyVignetteToBuffer(buffer, 2, 2);
    expect(result).toBeInstanceOf(Uint8Array);
    expect(result.length).toBe(buffer.length);
  });

  it('should preserve alpha in buffer', () => {
    setVignetteIntensity(1.0);
    const buffer = new Uint8Array([255, 255, 255, 128, 0, 0, 0, 200]);
    const result = applyVignetteToBuffer(buffer, 2, 2);
    expect(result[3]).toBe(128);
    expect(result[7]).toBe(200);
  });
});
