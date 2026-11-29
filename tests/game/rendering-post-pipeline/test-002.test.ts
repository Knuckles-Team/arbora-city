// GAME-RENDERING-POSTPIPELINE test — Pipeline configuration
// Test for GAME-RENDERING-POSTPIPELINE-R002

import { describe, it, expect } from 'vitest';
import { configureEffect, getEffectConfig, getAllEffectConfigs, setPipelineResolution, getPipelineResolution, setMaxPasses, getPipelineConfig } from '../../../src/game/rendering/post-pipeline/configure.js';

describe('GAME-RENDERING-POSTPIPELINE-R002 — Pipeline configuration', () => {
  it('should configure an effect', () => {
    const result = configureEffect('bloom', { enabled: true, intensity: 0.8 });
    expect(result).toBe(true);
  });

  it('should return false for unknown effect', () => {
    const result = configureEffect('unknownEffect' as any, { enabled: true });
    expect(result).toBe(false);
  });

  it('should get effect config', () => {
    const config = getEffectConfig('bloom');
    expect(config).toBeDefined();
    expect(config?.name).toBe('bloom');
  });

  it('should get all effect configs', () => {
    const configs = getAllEffectConfigs();
    expect(configs.length).toBeGreaterThan(0);
  });

  it('should set pipeline resolution', () => {
    setPipelineResolution(0.75);
    expect(getPipelineResolution()).toBe(0.75);
  });

  it('should clamp resolution to valid range', () => {
    setPipelineResolution(2.0);
    expect(getPipelineResolution()).toBe(1.0);
  });

  it('should set max passes', () => {
    setMaxPasses(6);
    const config = getPipelineConfig();
    expect(config.maxPasses).toBe(6);
  });

  it('should get full config', () => {
    const config = getPipelineConfig();
    expect(config).toBeDefined();
    expect(config.effects).toBeDefined();
  });
});
