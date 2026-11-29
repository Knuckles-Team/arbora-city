// GAME-RENDERING-FX test — Chromatic aberration via index
// Test for GAME-RENDERING-FX-R006

import { describe, it, expect } from 'vitest';
import { getEffectFlags, setAllEffects, EffectFlags } from '../../../src/game/rendering/fx/index.js';

describe('GAME-RENDERING-FX-R006 — Chromatic aberration', () => {
  it('should enable chromatic aberration', () => {
    setAllEffects({
      bloom: true, dof: true, motionBlur: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    const flags = getEffectFlags();
    expect(flags.chromaticAberration).toBe(true);
  });

  it('should disable chromatic aberration', () => {
    setAllEffects({
      bloom: true, dof: true, motionBlur: true,
      colorGrading: true, vignette: true, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.chromaticAberration).toBe(false);
  });

  it('should have chromatic aberration flag', () => {
    const flags = getEffectFlags();
    expect(flags.chromaticAberration).toBeDefined();
  });

  it('should toggle chromatic aberration', () => {
    setAllEffects({
      bloom: false, dof: false, motionBlur: false,
      colorGrading: false, vignette: false, chromaticAberration: true,
    });
    const flags = getEffectFlags();
    expect(flags.chromaticAberration).toBe(true);
  });
});
