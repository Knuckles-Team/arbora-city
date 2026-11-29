// GAME-RENDERING-FX test — DOF via index
// Test for GAME-RENDERING-FX-R003

import { describe, it, expect } from 'vitest';
import { getEffectFlags, setAllEffects, EffectFlags } from '../../../src/game/rendering/fx/index.js';

describe('GAME-RENDERING-FX-R003 — Depth of field', () => {
  it('should enable DOF effect', () => {
    setAllEffects({
      bloom: true, dof: true, motionBlur: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.dof).toBe(true);
  });

  it('should disable DOF effect', () => {
    setAllEffects({
      bloom: false, dof: false, motionBlur: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.dof).toBe(false);
  });

  it('should get effect flags with DOF', () => {
    const flags = getEffectFlags();
    expect(flags.dof).toBeDefined();
  });

  it('should toggle DOF', () => {
    setAllEffects({
      bloom: true, dof: true, motionBlur: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    setAllEffects({
      bloom: false, dof: false, motionBlur: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.dof).toBe(false);
  });
});
