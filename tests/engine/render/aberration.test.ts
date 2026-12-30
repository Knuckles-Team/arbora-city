// spec: CITY-RENDER-R007.9
/**
 * @file aberration.test.ts
 * @description CITY-RENDER-R007.9: chromatic aberration is a small edge
 * offset. The colour channels separate toward the screen edge by 0 to
 * 0.003 of the screen width, starting at 0.0008. It runs on the high
 * tier only, off under the reduced-motion setting and in photo mode.
 * Damage and warp feedback may raise it for 0.5 s.
 */
import { describe, expect, it } from 'vitest'
import {
  ABERRATION_OFFSET_DEFAULT,
  ABERRATION_OFFSET_MAX,
  ABERRATION_RAISE_MS,
  aberrationOffsetFor,
  aberrationPass,
  clampAberrationOffset,
  createAberrationParams,
} from '../../../src/engine/render/aberration'

describe('chromatic aberration', () => {
  // spec: CITY-RENDER-R007.9
  it('offset_range_and_gates', () => {
    // The offset runs from 0 to 0.003 of the screen width: 0.01 clamps
    // to 0.003, and it starts at 0.0008.
    expect(ABERRATION_OFFSET_MAX).toBe(0.003)
    expect(ABERRATION_OFFSET_DEFAULT).toBe(0.0008)
    expect(clampAberrationOffset(0.01)).toBe(0.003)
    expect(clampAberrationOffset(-0.01)).toBe(0)
    expect(clampAberrationOffset(0.002)).toBe(0.002)
    expect(createAberrationParams().offset).toBe(0.0008)
    expect(createAberrationParams({ offset: 0.01 }).offset).toBe(0.003)

    // The pass runs on the high tier only; it is skipped on the mid and
    // low tiers, in photo mode and under reduced motion.
    const params = createAberrationParams()
    expect(aberrationPass(params, { tier: 'high', photo: false, reducedMotion: false })).toBe(true)
    expect(aberrationPass(params, { tier: 'medium', photo: false, reducedMotion: false })).toBe(false)
    expect(aberrationPass(params, { tier: 'low', photo: false, reducedMotion: false })).toBe(false)
    expect(aberrationPass(params, { tier: 'high', photo: true, reducedMotion: false })).toBe(false)
    expect(aberrationPass(params, { tier: 'high', photo: false, reducedMotion: true })).toBe(false)
    // A zero offset adds no separation: the pass skips.
    expect(
      aberrationPass(createAberrationParams({ offset: 0 }), { tier: 'high', photo: false, reducedMotion: false }),
    ).toBe(false)

    // Damage and warp feedback may raise the offset for 0.5 s.
    expect(ABERRATION_RAISE_MS).toBe(500)
    expect(aberrationOffsetFor(true)).toBe(0.003)
    expect(aberrationOffsetFor(false)).toBe(0.0008)

    // Pure: the same input returns the same values.
    expect(clampAberrationOffset(0.002)).toBe(clampAberrationOffset(0.002))
  })
})
