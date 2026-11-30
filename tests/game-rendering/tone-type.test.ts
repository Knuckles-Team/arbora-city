// spec: TONE-R001
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  selectToneMappingType,
  getToneMappingType,
  applyToneMapping,
  applyToneMappingToBuffer,
  getToneMappingConfig,
  ToneMappingType,
  ToneMappingConfig,
} from '../../src/rendering/tone/type.js';

describe('TONE-R001 — Tone mapping type selection', () => {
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

  it('should apply Reinhard tone mapping', () => {
    selectToneMappingType(ToneMappingType.Reinhard);
    const result = applyToneMapping(1);
    expect(result).toBeCloseTo(0.5, 5);
  });

  it('should apply ACES tone mapping', () => {
    selectToneMappingType(ToneMappingType.ACES);
    const result = applyToneMapping(1);
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThanOrEqual(1);
  });

  it('should apply Linear tone mapping (clamp)', () => {
    selectToneMappingType(ToneMappingType.Linear);
    expect(applyToneMapping(0.5)).toBeCloseTo(0.5, 5);
    expect(applyToneMapping(1.5)).toBeCloseTo(1.0, 5);
    expect(applyToneMapping(-0.5)).toBeCloseTo(0.0, 5);
  });

  it('should handle zero input', () => {
    selectToneMappingType(ToneMappingType.ACES);
    expect(applyToneMapping(0)).toBe(0);
  });

  it('should apply tone mapping to buffer', () => {
    const buffer = new Float32Array([1, 1, 1, 1, 0.5, 0.5, 0.5, 1]);
    selectToneMappingType(ToneMappingType.Linear);
    const result = applyToneMappingToBuffer(buffer);
    expect(result).toBeInstanceOf(Uint8Array);
    expect(result.length).toBe(buffer.length);
    expect(result[0]).toBe(255);
  });

  it('should return default tone mapping config', () => {
    selectToneMappingType(ToneMappingType.ACES);
    const config = getToneMappingConfig();
    expect(config.type).toBe(ToneMappingType.ACES);
  });

  it('should return a copy of the config', () => {
    selectToneMappingType(ToneMappingType.Reinhard);
    const config = getToneMappingConfig();
    config.type = 999;
    expect(getToneMappingType()).toBe(ToneMappingType.Reinhard);
  });

  it('should have all ToneMappingType values', () => {
    expect(ToneMappingType.Reinhard).toBe(0);
    expect(ToneMappingType.ACES).toBe(1);
    expect(ToneMappingType.Linear).toBe(2);
    expect(ToneMappingType.Hable).toBe(3);
  });
});
