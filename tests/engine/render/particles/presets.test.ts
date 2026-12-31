// spec: CITY-RENDER-R009, CITY-KIT-R015, CITY-KIT-R025
/**
 * @file presets.test.ts
 * @description CITY-KIT-R015 and R025: the three catalog effects are particle presets of R009. Each stays inside its
 * particle cap in one batch, finishes within its duration, and repeats exactly for one seed.
 */
// spec: CITY-KIT-R015
// spec: CITY-KIT-R025
import { describe, expect, it } from 'vitest'
import { EFFECT_PRESETS, defineEffectPresets, effectPreset, playEffect } from '../../../../src/engine/render/particles/presets.js'
import { createParticleSystem } from '../../../../src/engine/render/particles/system.js'

const origin = { x: 0, y: 1, z: 0 }

describe('CITY-KIT-R015 effect presets', () => {
  it('presets_hold_caps_one_batch_and_finish', () => {
    expect(EFFECT_PRESETS.map((p) => p.id)).toEqual(['vfx.rain-splash', 'vfx.smoke-column', 'vfx.spark-burst'])
    defineEffectPresets()
    for (const preset of EFFECT_PRESETS) {
      const system = createParticleSystem('mid', 1)
      const peak = playEffect(system, preset.id, origin, preset.durationFrames)
      expect(peak, preset.id).toBeGreaterThan(0)
      expect(peak, preset.id).toBeLessThanOrEqual(preset.maxParticles)
      expect(system.stores().length, preset.id).toBeLessThanOrEqual(preset.maxBatches)
      // by the declared duration every particle has died
      expect(system.liveCount(), preset.id).toBe(0)
    }
  })

  it('a_seed_repeats_every_preset_exactly', () => {
    defineEffectPresets()
    for (const preset of EFFECT_PRESETS) {
      const snapshot = (seed: number) => {
        const system = createParticleSystem('mid', seed)
        playEffect(system, preset.id, origin, Math.min(30, preset.durationFrames))
        const s = system.stores()[0]
        return Array.from(s.pos.subarray(0, s.count * 3))
      }
      expect(snapshot(5), preset.id).toEqual(snapshot(5))
      expect(snapshot(5), preset.id).not.toEqual(snapshot(6))
    }
  })

  it('an_unknown_preset_refuses', () => {
    expect(() => effectPreset('vfx.nope')).toThrow(/EFFECT_UNKNOWN/)
  })
})
