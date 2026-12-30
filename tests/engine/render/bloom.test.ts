// spec: CITY-RENDER-R007.2
/**
 * @file bloom.test.ts
 * @description CITY-RENDER-R007.2: bloom intensity runs from 0 to 2 and
 * starts at 0.4 — 3 clamps to 2; the threshold is a luminance of 0.9 in
 * the HDR buffer — a pixel at 0.8 adds no glow, a pixel at 2.0 does; the
 * colour tints the glow and starts white; the area is a 5-level mip
 * chain at half resolution with a radius of 0.6; the low tier skips the
 * pass.
 */
import { describe, expect, it } from 'vitest'
import {
  BLOOM_COLOUR_DEFAULT,
  BLOOM_HALF_RESOLUTION,
  BLOOM_INTENSITY_DEFAULT,
  BLOOM_INTENSITY_MAX,
  BLOOM_LEVELS,
  BLOOM_RADIUS,
  BLOOM_THRESHOLD_LUMINANCE,
  bloomGlow,
  bloomPass,
  clampBloomIntensity,
  createBloomParams,
} from '../../../src/engine/render/bloom'

describe('bloom', () => {
  // spec: CITY-RENDER-R007.2
  it('ranges_threshold_colour_and_area', () => {
    // The intensity runs from 0 to 2 and starts at 0.4: 3 clamps to 2.
    expect(BLOOM_INTENSITY_DEFAULT).toBe(0.4)
    expect(BLOOM_INTENSITY_MAX).toBe(2)
    expect(clampBloomIntensity(3)).toBe(2)
    expect(clampBloomIntensity(-1)).toBe(0)
    expect(createBloomParams().intensity).toBe(0.4)

    // The threshold is a luminance of 0.9 in the HDR buffer: a pixel at
    // luminance 0.8 adds no glow; a pixel at 2.0 does.
    expect(BLOOM_THRESHOLD_LUMINANCE).toBe(0.9)
    const params = createBloomParams()
    expect(params.threshold).toBe(0.9)
    expect(bloomGlow(0.8, params)).toBe(0)
    expect(bloomGlow(2.0, params)).toBeGreaterThan(0)

    // The colour tints the glow and starts white.
    expect(BLOOM_COLOUR_DEFAULT).toEqual({ r: 1, g: 1, b: 1 })
    expect(params.colour).toEqual({ r: 1, g: 1, b: 1 })

    // The area: a 5-level mip chain at half resolution, radius 0.6.
    expect(BLOOM_LEVELS).toBe(5)
    expect(params.levels).toBe(5)
    expect(BLOOM_RADIUS).toBe(0.6)
    expect(params.radius).toBe(0.6)
    expect(BLOOM_HALF_RESOLUTION).toBe(0.5)

    // Bloom is off on the low tier: the pass skips it there and runs on
    // the higher tiers.
    expect(bloomPass(params, 'low')).toBe(false)
    expect(bloomPass(params, 'high')).toBe(true)
    expect(bloomPass(params, 'medium')).toBe(true)
  })
})
