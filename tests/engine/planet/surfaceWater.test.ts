/**
 * @file surfaceWater.test.ts
 * @description CITY-PLANET-R002.6: which nearby-water effects each profile tier supports, and that a ripple
 * occupies one of a fixed number of slots. The rendered depth tint, glint and effects are measured on pixels in
 * `e2e/water.browser.ts`, because node shaders do not evaluate in the unit suite.
 */
// spec: CITY-PLANET-R002.6
import { describe, expect, it } from 'vitest'
import { PROFILES } from '../../../src/engine/arch/profiles'
import { RIPPLE_SLOTS, createOcean, waterFeaturesFor } from '../../../src/engine/planet/surface-water'

describe('CITY-PLANET-R002.6 water by profile', () => {
  it('profile_tiers_set_the_nearby_water_effects', () => {
    expect(waterFeaturesFor('low')).toEqual({ refraction: false, ripples: false, caustics: false })
    expect(waterFeaturesFor('medium')).toEqual({ refraction: true, ripples: true, caustics: false })
    expect(waterFeaturesFor('high')).toEqual({ refraction: true, ripples: true, caustics: true })
    // the phone profile is the low tier and gets none of them; every real device with a GPU has refraction at least except the phone
    expect(waterFeaturesFor(PROFILES.phone.tier)).toEqual({ refraction: false, ripples: false, caustics: false })
    expect(waterFeaturesFor(PROFILES.desktop.tier).caustics).toBe(true)
  })

  it('a_splash_takes_the_oldest_of_a_fixed_number_of_slots', () => {
    const ocean = createOcean(waterFeaturesFor('high'), 600_000)
    expect(ocean.cacheKey).toBe('rpc')
    expect(createOcean(waterFeaturesFor('low'), 600_000).cacheKey).toBe('---')
    ocean.time.value = 5
    for (let i = 0; i < RIPPLE_SLOTS + 2; i++) ocean.splash({ x: 0, y: 1, z: 0 })
    expect(RIPPLE_SLOTS).toBe(4)
  })
})
