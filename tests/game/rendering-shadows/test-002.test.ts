// GAME-RENDERING-SHADOWS test — Shadow cascades
// Test for GAME-RENDERING-SHADOWS-R002

import { describe, it, expect } from 'vitest';
import { setShadowCascadeCount, setShadowCascadeSplits, calculateCascadeSplits, getCascadeConfig, setCascadeFarPlane } from '../../../src/game/rendering/shadows/cascades.js';

describe('GAME-RENDERING-SHADOWS-R002 — Shadow cascades', () => {
  it('should set cascade count', () => {
    setShadowCascadeCount(3);
    const config = getCascadeConfig();
    expect(config.count).toBe(3);
  });

  it('should set cascade splits', () => {
    setShadowCascadeSplits([0.1, 0.3, 0.5]);
    const config = getCascadeConfig();
    expect(config.splits.length).toBe(3);
  });

  it('should clamp split values', () => {
    setShadowCascadeSplits([-0.5, 1.5]);
    const config = getCascadeConfig();
    for (const s of config.splits) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
  });

  it('should calculate cascade splits', () => {
    const splits = calculateCascadeSplits(0.1, 100);
    expect(splits.length).toBeGreaterThan(0);
    expect(splits[0].start).toBe(0.1);
  });

  it('should set far plane', () => {
    setCascadeFarPlane(2000);
    const config = getCascadeConfig();
    expect(config.farPlane).toBe(2000);
  });

  it('should clamp far plane', () => {
    setCascadeFarPlane(5);
    const config = getCascadeConfig();
    expect(config.farPlane).toBeGreaterThanOrEqual(10);
  });
});
