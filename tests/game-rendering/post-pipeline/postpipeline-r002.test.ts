// spec: POSTPIPELINE-R002
import { describe, it, expect } from 'vitest';
import { configureEffect, getEffectConfig, getAllEffectConfigs, setPipelineResolution, getPipelineResolution, setMaxPasses, getPipelineConfig } from '../../../src/rendering/post-pipeline/configure.ts';
describe('POSTPIPELINE-R002', () => {
  it('exports configureEffect', () => {
    expect(typeof configureEffect).toBe('function');
  });
  it('exports getEffectConfig', () => {
    expect(typeof getEffectConfig).toBe('function');
  });
  it('exports getAllEffectConfigs', () => {
    expect(typeof getAllEffectConfigs).toBe('function');
  });
  it('exports setPipelineResolution', () => {
    expect(typeof setPipelineResolution).toBe('function');
  });
  it('exports getPipelineResolution', () => {
    expect(typeof getPipelineResolution).toBe('function');
  });
  it('exports setMaxPasses', () => {
    expect(typeof setMaxPasses).toBe('function');
  });
  it('exports getPipelineConfig', () => {
    expect(typeof getPipelineConfig).toBe('function');
  });
});
