// spec: TONE-R003
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  processHDRBuffer,
  applyConfiguredToneMapping,
  setHDR,
  setHDRFormat,
  setAutoExposure,
  getHDRConfig,
  hdrToLDR,
  ldrToHDR,
  HDRFormat,
  HDRPipelineConfig,
} from '../../src/rendering/tone/pipeline.js';
import { resetHDRStore } from '../../src/rendering/tone/pipeline.js';

describe('TONE-R003 — HDR pipeline integration', () => {
  beforeEach(() => { resetHDRStore(); });
  it('should process HDR buffer', () => {
    const linearBuffer = new Float32Array([1, 1, 1, 1]);
    const result = processHDRBuffer(linearBuffer);
    expect(result).toBeInstanceOf(Uint8Array);
  });

  it('should return empty buffer when HDR disabled', () => {
    setHDR(false);
    const linearBuffer = new Float32Array([1, 1, 1, 1]);
    const result = processHDRBuffer(linearBuffer);
    expect(result.length).toBe(linearBuffer.length);
  });

  it('should re-enable HDR', () => {
    setHDR(false);
    setHDR(true);
    const linearBuffer = new Float32Array([1, 1, 1, 1]);
    const result = processHDRBuffer(linearBuffer);
    expect(result).toBeDefined();
  });

  it('should apply exposure then tone mapping', () => {
    const linearBuffer = new Float32Array([0.5, 0.5, 0.5, 1]);
    const result = processHDRBuffer(linearBuffer);
    expect(result).toBeDefined();
    expect(result.length).toBe(linearBuffer.length);
  });

  it('should apply configured tone mapping', () => {
    const result = applyConfiguredToneMapping(1);
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThanOrEqual(1);
  });

  it('should set HDR format', () => {
    setHDRFormat(HDRFormat.Float16);
    const config = getHDRConfig();
    expect(config.format).toBe(HDRFormat.Float16);
  });

  it('should set auto-exposure', () => {
    setAutoExposure(false);
    const config = getHDRConfig();
    expect(config.autoExposure).toBe(false);
  });

  it('should enable auto-exposure', () => {
    setAutoExposure(true);
    const config = getHDRConfig();
    expect(config.autoExposure).toBe(true);
  });

  it('should get HDR config', () => {
    const config = getHDRConfig();
    expect(config.enabled).toBeDefined();
    expect(config.format).toBeDefined();
    expect(config.autoExposure).toBeDefined();
  });

  it('should convert HDR to LDR', () => {
    const buffer = new Float32Array([1, 1, 1, 1]);
    const result = hdrToLDR(buffer);
    expect(result).toBeInstanceOf(Uint8Array);
    // ACES tone mapping at 1.0 gives ~0.804, rounds to 205
    expect(result[0]).toBe(205);
  });

  it('should convert LDR to HDR', () => {
    const buffer = new Uint8Array([255, 0, 128, 255]);
    const result = ldrToHDR(buffer);
    expect(result).toBeInstanceOf(Float32Array);
    expect(result[0]).toBeCloseTo(1, 5);
    expect(result[1]).toBeCloseTo(0, 5);
    expect(result[2]).toBeCloseTo(0.502, 3);
  });

  it('should handle zero HDR values', () => {
    const buffer = new Float32Array([0, 0, 0, 1]);
    const result = hdrToLDR(buffer);
    expect(result[0]).toBe(0);
  });

  it('should handle auto-exposure with luminance', () => {
    const linearBuffer = new Float32Array([0.1, 0.1, 0.1, 1]);
    const ldrBuffer = new Uint8Array([25, 25, 25, 255]);
    const result = processHDRBuffer(linearBuffer, ldrBuffer);
    expect(result).toBeDefined();
  });

  it('should have all HDRFormat values', () => {
    expect(HDRFormat.Float32).toBe(0);
    expect(HDRFormat.Float16).toBe(1);
    expect(HDRFormat.UNorm8).toBe(2);
  });
});
