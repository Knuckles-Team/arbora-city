// spec: CITY-PERF-R019.1
/**
 * @file planetShares.test.ts
 * @description CITY-PERF-R019.1 — the shares of one frame add up to the
 * target: the 1440 shares sum to 8.33 ms, the 4K shares (each doubled)
 * sum to 16.67 ms within 0.01, and every pass name of the planet frame is
 * in the share table.
 */
import { describe, expect, it } from 'vitest'
import { PLANET_PASSES, planetSharesMs } from '../../../src/engine/core/budgets'

describe('CITY-PERF-R019.1 planet frame shares', () => {
  // spec: CITY-PERF-R019.1
  it('shares_sum_to_the_target', () => {
    // The 1440 shares sum to the 8.33 ms frame target.
    const at1440 = planetSharesMs(1440)
    const sum1440 = Object.values(at1440).reduce((a, b) => a + b, 0)
    expect(sum1440).toBeCloseTo(8.33, 6)

    // At 4K upscaled each share doubles, so the sum is within 0.01 of
    // 16.67 ms. The doubled sum is 16.66; the 1e-9 slack is binary
    // floating-point hygiene — a picosecond against a 0.01 ms tolerance —
    // so the assertion reads the requirement, not the representation.
    const at2160 = planetSharesMs(2160)
    const sum2160 = Object.values(at2160).reduce((a, b) => a + b, 0)
    expect(Math.abs(sum2160 - 16.67)).toBeLessThanOrEqual(0.01 + 1e-9)
    // Each 4K share is exactly double its 1440 share.
    for (const name of Object.keys(at1440)) expect(at2160[name]).toBe(at1440[name] * 2)

    // Every pass name of the planet frame is in the share table.
    const keys = Object.keys(at1440)
    for (const pass of PLANET_PASSES) expect(keys).toContain(pass)
  })
})