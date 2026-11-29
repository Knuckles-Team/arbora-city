// GAME-RENDERING-SHADOWS test — Shadow filtering
// Test for GAME-RENDERING-SHADOWS-R003

import { describe, it, expect } from 'vitest';
import { setShadowFilterType, setShadowFilterRadius, sampleShadowPCF, filterShadowMap, getFilterConfig, ShadowFilterType } from '../../../src/game/rendering/shadows/filter.js';

describe('GAME-RENDERING-SHADOWS-R003 — Shadow filtering', () => {
  it('should set filter type', () => {
    setShadowFilterType(ShadowFilterType.PCF);
    const config = getFilterConfig();
    expect(config.type).toBe(ShadowFilterType.PCF);
  });

  it('should set filter radius', () => {
    setShadowFilterRadius(4);
    const config = getFilterConfig();
    expect(config.radius).toBe(4);
  });

  it('should clamp filter radius', () => {
    setShadowFilterRadius(20);
    const config = getFilterConfig();
    expect(config.radius).toBeLessThanOrEqual(8);
  });

  it('should sample shadow with PCF', () => {
    const depths = new Float32Array(256).fill(500);
    depths[0] = 0; // Close depth
    const result = sampleShadowPCF(depths, 16, 16, 0, 0, 100);
    expect(result).toBeDefined();
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThanOrEqual(1);
  });

  it('should filter a shadow map', () => {
    const depths = new Float32Array(256).fill(500);
    const blurred = filterShadowMap(depths, 16, 16);
    expect(blurred.length).toBe(256);
  });

  it('should get filter config', () => {
    const config = getFilterConfig();
    expect(config).toBeDefined();
    expect(config.radius).toBeDefined();
    expect(config.softness).toBeDefined();
  });
});
