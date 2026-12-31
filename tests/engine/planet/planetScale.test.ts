/**
 * @file planetScale.test.ts
 * @description CITY-PLANET-R020.1: the twelve radius-and-leaf pairs of the data model give their stated level
 * counts, the root cube holds the highest permitted ground, and a leaf outside 0.004 m to 0.05 m or a count
 * above 40 refuses PLANET_SCALE_UNSUPPORTED.
 */
// spec: CITY-PLANET-R020.1
import { describe, expect, it } from 'vitest'
import { LEAF_CELL_M, planetScale } from '../../../src/engine/planet/planetScale'

const KM = 1_000

describe('CITY-PLANET-R020.1 planet scale', () => {
  it('levels_for_every_radius_and_leaf', () => {
    const pairs: Array<[radiusM: number, leafM: number, levels: number]> = [
      [6_371 * KM, 0.05, 25],
      [6_371 * KM, 0.01, 28],
      [6_371 * KM, 0.004, 29],
      [12_742 * KM, 0.05, 26],
      [12_742 * KM, 0.01, 29],
      [12_742 * KM, 0.004, 30],
      [69_911 * KM, 0.05, 29],
      [69_911 * KM, 0.01, 31],
      [69_911 * KM, 0.004, 33],
      [696_340 * KM, 0.05, 32],
      [696_340 * KM, 0.01, 35],
      [696_340 * KM, 0.004, 36],
    ]
    for (const [radiusM, leafM, levels] of pairs) {
      const scale = planetScale(radiusM, leafM)
      expect(scale.levels, `${radiusM} m at ${leafM} m`).toBe(levels)
      expect(scale.leafM).toBe(leafM)
      // the root edge is exact: 16 x leaf x 2^(levels - 1), so every level has an exact cell size
      expect(scale.rootEdgeM).toBe(16 * leafM * 2 ** (levels - 1))
      // the root cube holds the highest ground: the ground reaches the radius plus 20 km
      expect(scale.rootEdgeM).toBeGreaterThanOrEqual(2 * (radiusM + 20_000))
    }
    // the leaf cell is a world constant of 0.01 m
    expect(LEAF_CELL_M).toBe(0.01)
    // a radius that needs 41 levels refuses; one that needs exactly 40 holds
    // (levels = ceil(log2(2R / 0.16)) + 1, so 41 needs R above 2^39 / 12.5 metres)
    expect(planetScale(3e10, 0.01).levels).toBe(40)
    expect(() => planetScale(4.4e10, 0.01)).toThrow('PLANET_SCALE_UNSUPPORTED')
    // a leaf outside 0.004 m to 0.05 m refuses; the bounds themselves hold
    expect(() => planetScale(6_371 * KM, 0.0039)).toThrow('PLANET_SCALE_UNSUPPORTED')
    expect(() => planetScale(6_371 * KM, 0.051)).toThrow('PLANET_SCALE_UNSUPPORTED')
  })
})