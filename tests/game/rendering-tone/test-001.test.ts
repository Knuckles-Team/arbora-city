// GAME-RENDERING-TONE test — Tone mapping type
// Test for GAME-RENDERING-TONE-R001

import { describe, it, expect } from 'vitest';
import { ToneMappingType, selectToneMappingType, getToneMappingType, applyToneMapping, applyToneMappingToBuffer, getToneMappingConfig } from '../../../src/game/rendering/tone/type.js';

describe('GAME-RENDERING-TONE-R001 — Tone mapping type', () => {
  it('should select Reinhard tone mapping', () => {
    selectToneMappingType(ToneMappingType.Reinhard);
    expect(getToneMappingType()).toBe(ToneMappingType.Reinhard);
  });

  it('should select ACES tone mapping', () => {
    selectToneMappingType(ToneMappingType.ACES);
    expect(getToneMappingType()).toBe(ToneMappingType.ACES);
  });

  it('should select Linear tone mapping', () => {
    selectToneMappingType(ToneMappingType.Linear);
    expect(getToneMappingType()).toBe(ToneMappingType.Linear);
  });

  it('should select Hable tone mapping', () => {
    selectToneMappingType(ToneMappingType.Hable);
    expect(getToneMappingType()).toBe(ToneMappingType.Hable);
  });

  it('should apply tone mapping to a value', () => {
    const mapped = applyToneMapping(1.0);
    expect(mapped).toBeGreaterThanOrEqual(0);
    expect(mapped).toBeLessThanOrEqual(1);
  });

  it('should handle values above 1.0', () => {
    const mapped = applyToneMapping(10.0);
    expect(mapped).toBeLessThanOrEqual(1);
  });

  it('should apply tone mapping to buffer', () => {
    const buffer = new Float32Array([1.0, 0.5, 0.3, 1.0, 2.0, 1.0, 0.5, 1.0]);
    const result = applyToneMappingToBuffer(buffer);
    expect(result.length).toBe(8);
    expect(result[0]).toBeLessThanOrEqual(255);
  });

  it('should get tone mapping config', () => {
    const config = getToneMappingConfig();
    expect(config.type).toBeDefined();
    expect(config.exposure).toBeDefined();
  });
});
