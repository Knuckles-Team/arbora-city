// GAME-RENDERING-FX test — Bloom effect (via index)
// Test for GAME-RENDERING-FX-R001

import { describe, it, expect } from 'vitest';
import { getEffectFlags, setAllEffects, type EffectFlags } from '../../../src/game/rendering/fx/index.js';

describe('GAME-RENDERING-FX-R001 — Bloom effect', () => {
  it('should get bloom config', () => {
    const flags = getEffectFlags();
    expect(flags).toBeDefined();
    expect(typeof flags.bloom).toBe('boolean');
  });

  it('should set all effect flags', () => {
    const flags: EffectFlags = {
      bloom: true, motionBlur: true, dof: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    };
    setAllEffects(flags);
    const result = getEffectFlags();
    expect(result.bloom).toBe(true);
    expect(result.motionBlur).toBe(true);
    expect(result.dof).toBe(false);
  });

  it('should disable all effects', () => {
    const flags: EffectFlags = {
      bloom: false, motionBlur: false, dof: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    };
    setAllEffects(flags);
    const result = getEffectFlags();
    expect(result.bloom).toBe(false);
    expect(result.dof).toBe(false);
  });

  it('should toggle individual effects', () => {
    setAllEffects({
      bloom: true, motionBlur: true, dof: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    const flags = getEffectFlags();
    expect(flags.bloom).toBe(true);
  });
});
