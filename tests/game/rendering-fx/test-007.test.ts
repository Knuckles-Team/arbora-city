// GAME-RENDERING-FX test — Combine all effects (via index)
// Test for GAME-RENDERING-FX-R007

import { describe, it, expect } from 'vitest';
import { getEffectFlags, setAllEffects, getAvailableEffects, type EffectFlags } from '../../../src/game/rendering/fx/index.js';

describe('GAME-RENDERING-FX-R007 — Effect combining', () => {
  it('should return available effects list', () => {
    const effects = getAvailableEffects();
    expect(effects.length).toBeGreaterThan(0);
    expect(effects).toContain('bloom');
    expect(effects).toContain('motionBlur');
    expect(effects).toContain('dof');
  });

  it('should get effect flags', () => {
    const flags = getEffectFlags();
    expect(flags).toBeDefined();
    expect(typeof flags.bloom).toBe('boolean');
  });

  it('should set all effect flags', () => {
    const flags: EffectFlags = {
      bloom: false, motionBlur: false, dof: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    };
    setAllEffects(flags);
    const result = getEffectFlags();
    expect(result.bloom).toBe(false);
    expect(result.dof).toBe(false);
  });

  it('should enable all effects', () => {
    setAllEffects({
      bloom: true, motionBlur: true, dof: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    const flags = getEffectFlags();
    expect(flags.bloom).toBe(true);
    expect(flags.chromaticAberration).toBe(true);
  });

  it('should disable all effects', () => {
    setAllEffects({
      bloom: false, motionBlur: false, dof: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.bloom).toBe(false);
  });

  it('should get available effects count', () => {
    const effects = getAvailableEffects();
    expect(effects.length).toBeGreaterThanOrEqual(6);
  });

  it('should check available effects includes all types', () => {
    const effects = getAvailableEffects();
    for (const effect of ['bloom', 'motionBlur', 'dof', 'colorGrading', 'vignette', 'chromaticAberration']) {
      expect(effects).toContain(effect);
    }
  });
});
