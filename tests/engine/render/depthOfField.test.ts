// spec: CITY-RENDER-R007.5
/**
 * @file depthOfField.test.ts
 * @description CITY-RENDER-R007.5: depth of field blurs by distance from
 * a focal point. The focal distance runs from 0.3 to 1000 m; the
 * aperture runs from f/1.4 to f/16; the circle of confusion grows with
 * the distance from focus and is capped at 8 px at half resolution.
 * Depth of field runs in photo mode and in dialogue cameras only, and
 * never on the low tier.
 */
import { describe, expect, it } from 'vitest'
import {
  DOF_APERTURE_MAX,
  DOF_APERTURE_MIN,
  DOF_FOCAL_MAX_M,
  DOF_FOCAL_MIN_M,
  DOF_HALF_RESOLUTION,
  DOF_MAX_BLUR_PX,
  circleOfConfusion,
  clampAperture,
  clampFocalDistance,
  createDofParams,
  dofPass,
} from '../../../src/engine/render/depthOfField'

describe('depth of field', () => {
  // spec: CITY-RENDER-R007.5
  it('focus_aperture_and_blur_cap', () => {
    // The focal distance runs from 0.3 to 1000 m; the aperture from
    // f/1.4 to f/16; the cap is 8 px at half resolution.
    expect(DOF_FOCAL_MIN_M).toBe(0.3)
    expect(DOF_FOCAL_MAX_M).toBe(1000)
    expect(DOF_APERTURE_MIN).toBe(1.4)
    expect(DOF_APERTURE_MAX).toBe(16)
    expect(DOF_MAX_BLUR_PX).toBe(8)
    expect(DOF_HALF_RESOLUTION).toBe(0.5)
    expect(clampFocalDistance(0.1)).toBe(0.3)
    expect(clampFocalDistance(2000)).toBe(1000)
    expect(clampFocalDistance(12)).toBe(12)
    expect(clampAperture(1.0)).toBe(1.4)
    expect(clampAperture(22)).toBe(16)
    expect(clampAperture(4)).toBe(4)

    const params = createDofParams(12, 4)
    expect(params.focalDistance).toBe(12)
    expect(params.aperture).toBe(4)
    expect(params.maxBlurPx).toBe(8)

    // A pixel at the focal distance has zero blur.
    expect(circleOfConfusion(12, params)).toBe(0)
    expect(circleOfConfusion(params.focalDistance, params)).toBe(0)

    // The blur at f/1.4 is larger than at f/16.
    const wide = createDofParams(12, DOF_APERTURE_MIN)
    const narrow = createDofParams(12, DOF_APERTURE_MAX)
    expect(circleOfConfusion(14, wide)).toBeGreaterThan(circleOfConfusion(14, narrow))
    expect(circleOfConfusion(14, wide)).toBeGreaterThan(0)

    // The blur never exceeds 8 px — and the cap is reached at the far
    // defocus extremes.
    for (const distance of [0, 0.3, 1, 12.5, 100, 1000, 5000]) {
      expect(circleOfConfusion(distance, params)).toBeLessThanOrEqual(DOF_MAX_BLUR_PX)
      expect(circleOfConfusion(distance, wide)).toBeLessThanOrEqual(DOF_MAX_BLUR_PX)
      expect(circleOfConfusion(distance, narrow)).toBeLessThanOrEqual(DOF_MAX_BLUR_PX)
    }
    expect(circleOfConfusion(1000, wide)).toBe(8)
    expect(circleOfConfusion(0, wide)).toBe(8)

    // Pure: the same input returns the same values.
    expect(circleOfConfusion(20, params)).toBe(circleOfConfusion(20, params))

    // The pass is skipped outside photo mode and dialogue, and never on
    // the low tier.
    expect(dofPass(params, { tier: 'high', camera: 'game' })).toBe(false)
    expect(dofPass(params, { tier: 'low', camera: 'photo' })).toBe(false)
    expect(dofPass(params, { tier: 'low', camera: 'dialogue' })).toBe(false)
    expect(dofPass(params, { tier: 'high', camera: 'photo' })).toBe(true)
    expect(dofPass(params, { tier: 'medium', camera: 'dialogue' })).toBe(true)
    expect(dofPass(params, { tier: 'high', camera: 'dialogue' })).toBe(true)
  })
})
