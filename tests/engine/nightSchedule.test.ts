/**
 * @file nightSchedule.test.ts
 * @description The fixed-schedule night factor: day 0, full night at midnight, eased dusk and dawn.
 */
// spec: CITY-WORLD-R069
import { describe, expect, it } from 'vitest'
import { computeNightFactor } from '../../src/engine/core/render3d/scene'

const H = 3600

describe('computeNightFactor', () => {
  it('is 0 through the day and 1 at midnight', () => {
    expect(computeNightFactor(12 * H)).toBe(0)
    expect(computeNightFactor(7 * H)).toBe(0)
    expect(computeNightFactor(18 * H)).toBe(0)
    expect(computeNightFactor(0)).toBe(1)
    expect(computeNightFactor(24 * H)).toBe(1)
  })

  it('rises from sunset to midnight and falls to sunrise', () => {
    expect(computeNightFactor(21 * H)).toBeCloseTo(0.5)
    expect(computeNightFactor(3 * H)).toBeCloseTo(0.5)
    expect(computeNightFactor(20 * H)).toBeLessThan(computeNightFactor(22 * H))
    expect(computeNightFactor(2 * H)).toBeGreaterThan(computeNightFactor(4 * H))
    expect(computeNightFactor(6 * H)).toBe(0)
  })
})
