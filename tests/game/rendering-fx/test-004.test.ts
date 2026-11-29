// GAME-RENDERING-FX test — Color grading via index
// Test for GAME-RENDERING-FX-R004

import { describe, it, expect } from 'vitest';
import { getEffectFlags, setAllEffects, EffectFlags } from '../../../src/game/rendering/fx/index.js';

describe('GAME-RENDERING-FX-R004 — Color grading', () => {
  it('should enable color grading effect', () => {
    setAllEffects({
      bloom: true, dof: true, motionBlur: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    const flags = getEffectFlags();
    expect(flags.colorGrading).toBe(true);
  });

  it('should disable color grading effect', () => {
    setAllEffects({
      bloom: false, dof: false, motionBlur: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.colorGrading).toBe(false);
  });

  it('should have color grading flag', () => {
    const flags = getEffectFlags();
    expect(flags.colorGrading).toBeDefined();
  });

  it('should toggle color grading', () => {
    setAllEffects({
      bloom: false, dof: false, motionBlur: false,
      colorGrading: true, vignette: false, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.colorGrading).toBe(true);
  });
});
