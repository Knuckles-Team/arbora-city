// GAME-RENDERING-FX test — Effect toggling (via index)
// Test for GAME-RENDERING-FX-R008

import { describe, it, expect, beforeEach } from 'vitest';
import { getEffectFlags, setAllEffects, EffectFlags } from '../../../src/game/rendering/fx/index.js';

describe('GAME-RENDERING-FX-R008 — Effect toggling', () => {
  beforeEach(() => {
    // Reset to known state
    setAllEffects({
      bloom: true, motionBlur: true, dof: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
  });

  it('should toggle bloom effect', () => {
    expect(getEffectFlags().bloom).toBe(true);
    setAllEffects({
      bloom: false, motionBlur: true, dof: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    expect(getEffectFlags().bloom).toBe(false);
  });

  it('should toggle motion blur effect', () => {
    setAllEffects({
      bloom: true, motionBlur: false, dof: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    expect(getEffectFlags().motionBlur).toBe(false);
  });

  it('should toggle dof effect', () => {
    setAllEffects({
      bloom: true, dof: false, motionBlur: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    expect(getEffectFlags().dof).toBe(false);
  });

  it('should enable all effects', () => {
    setAllEffects({
      bloom: false, motionBlur: false, dof: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    });
    setAllEffects({
      bloom: true, motionBlur: true, dof: true,
      colorGrading: true, vignette: true, chromaticAberration: true,
    });
    const flags = getEffectFlags();
    expect(flags.bloom).toBe(true);
    expect(flags.motionBlur).toBe(true);
    expect(flags.dof).toBe(true);
  });

  it('should disable all effects', () => {
    setAllEffects({
      bloom: false, motionBlur: false, dof: false,
      colorGrading: false, vignette: false, chromaticAberration: false,
    });
    const flags = getEffectFlags();
    expect(flags.bloom).toBe(false);
    expect(flags.chromaticAberration).toBe(false);
  });

  it('should get effect flags', () => {
    const flags = getEffectFlags();
    expect(flags).toBeDefined();
    expect(typeof flags.bloom).toBe('boolean');
  });

  it('should support individual toggles', () => {
    setAllEffects({
      bloom: true, dof: false, motionBlur: true,
      colorGrading: true, vignette: false, chromaticAberration: true,
    });
    const flags = getEffectFlags();
    expect(flags.bloom).toBe(true);
    expect(flags.dof).toBe(false);
    expect(flags.vignette).toBe(false);
  });
});
