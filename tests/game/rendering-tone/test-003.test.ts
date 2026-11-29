// GAME-RENDERING-TONE test — HDR pipeline
// Test for GAME-RENDERING-TONE-R003

import { describe, it, expect } from 'vitest';
import { processHDRBuffer, setHDR, setHDRFormat, setAutoExposure, getHDRConfig, hdrToLDR, ldrToHDR, HDRFormat } from '../../../src/game/rendering/tone/pipeline.js';

describe('GAME-RENDERING-TONE-R003 — HDR pipeline', () => {
  it('should process HDR buffer', () => {
    const linearBuffer = new Float32Array([0.5, 0.3, 0.2, 1.0]);
    const ldrBuffer = new Uint8Array([255, 200, 150, 255]);
    const result = processHDRBuffer(linearBuffer, ldrBuffer);
    expect(result.length).toBe(4);
  });

  it('should skip processing when HDR is disabled', () => {
    setHDR(false);
    const linearBuffer = new Float32Array([0.5, 0.3, 0.2, 1.0]);
    const result = processHDRBuffer(linearBuffer);
    expect(result.length).toBe(4);
  });

  it('should re-enable HDR', () => {
    setHDR(true);
  });

  it('should set HDR format', () => {
    setHDRFormat(HDRFormat.Float16);
    const config = getHDRConfig();
    expect(config.format).toBe(HDRFormat.Float16);
  });

  it('should toggle auto-exposure', () => {
    setAutoExposure(false);
    const config = getHDRConfig();
    expect(config.autoExposure).toBe(false);
  });

  it('should get HDR config', () => {
    const config = getHDRConfig();
    expect(config.enabled).toBeDefined();
    expect(config.format).toBeDefined();
  });

  it('should convert HDR to LDR', () => {
    const hdr = new Float32Array([0.5, 0.3, 0.2, 1.0]);
    const ldr = hdrToLDR(hdr);
    expect(ldr.length).toBe(4);
    expect(ldr[0]).toBeLessThanOrEqual(255);
  });

  it('should convert LDR to HDR', () => {
    const ldr = new Uint8Array([200, 100, 50, 255]);
    const hdr = ldrToHDR(ldr);
    expect(hdr.length).toBe(4);
    expect(hdr[0]).toBeLessThanOrEqual(1.0);
  });
});
