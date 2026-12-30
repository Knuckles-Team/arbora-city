// spec: CITY-PERF-R004
/**
 * @file lod.test.ts
 * @description CITY-PERF-R004 — distance levels of detail: each placed
 * family switches LOD at its catalog `lodDistancesM`, multiplied by 0.6
 * at `low`, 1.0 at `medium` and 1.5 at `high`. A building at 150 m of
 * the `building-small` family: `low` shows LOD1, `medium` LOD1 and
 * `high` LOD0. Batched and instanced families switch per chunk by the
 * chunk centre distance.
 */
import { describe, expect, it } from 'vitest'
import type { QualityTier } from '../../../src/engine/arch/profiles'
import { lodLevelAt, scaledDistances, TIER_LOD_SCALE, updateLods } from '../../../src/engine/core/render3d/lod'
import { kitStyle } from '../../../src/engine/kit/style'

describe('CITY-PERF-R004 distance LOD', () => {
  // spec: CITY-PERF-R004
  it('switch_distances_scale_with_tier', () => {
    // The tier multipliers: 0.6 at low, 1.0 at medium and 1.5 at high.
    expect(TIER_LOD_SCALE).toEqual({ low: 0.6, medium: 1.0, high: 1.5 })

    // The catalog distances of building-small: 0, 120 and 300 metres.
    const buildingSmall = kitStyle.lodDistancesM['building-small']
    expect(buildingSmall).toEqual([0, 120, 300])

    // The tier scales the catalog distances: [0, 72, 180] at low,
    // [0, 120, 300] at medium and [0, 180, 450] at high.
    expect(scaledDistances(buildingSmall, 'low')).toEqual([0, 72, 180])
    expect(scaledDistances(buildingSmall, 'medium')).toEqual([0, 120, 300])
    expect(scaledDistances(buildingSmall, 'high')).toEqual([0, 180, 450])

    // A building at 150 m: low shows LOD1 (72 <= 150 < 180), medium
    // shows LOD1 (120 <= 150 < 300) and high shows LOD0 (150 < 180).
    const camera = { x: 0, z: 0 }
    const family = { id: 'tower', distancesM: buildingSmall, x: 150, z: 0 }
    expect(updateLods(camera, 'low', [family]).tower).toBe(1)
    expect(updateLods(camera, 'medium', [family]).tower).toBe(1)
    expect(updateLods(camera, 'high', [family]).tower).toBe(0)

    // A family switches at its distance: at exactly 120 m medium shows
    // LOD1, and beyond the last switch distance it shows the last level.
    expect(lodLevelAt(120, scaledDistances(buildingSmall, 'medium'))).toBe(1)
    expect(lodLevelAt(1000, scaledDistances(buildingSmall, 'medium'))).toBe(2)

    // Batched and instanced families switch per chunk by the chunk centre
    // distance: the entry stands at the chunk centre 100 m, so low shows
    // LOD1 there — while a member at 200 m would show LOD2.
    const block = { id: 'block', distancesM: buildingSmall, x: 100, z: 0 }
    expect(updateLods(camera, 'low', [block]).block).toBe(1)
    expect(lodLevelAt(200, scaledDistances(buildingSmall, 'low'))).toBe(2)

    // Pure: the same input gives the same output, frame after frame.
    const tier: QualityTier = 'medium'
    expect(updateLods(camera, tier, [family])).toEqual(updateLods(camera, tier, [family]))
  })
})