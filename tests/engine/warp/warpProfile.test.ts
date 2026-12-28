// spec: CITY-WARP-R001.4
// spec: CITY-WARP-R001.3
// spec: CITY-WARP-R001.2
// spec: CITY-WARP-R001.1
import { describe, expect, it } from 'vitest'
import { warpProfile } from '../../../src/engine/warp/warpPass.js'

describe('CITY-WARP-R001 warp profiles', () => {
  it('warp_1_is_static', () => {
    const p = warpProfile(1)
    expect(p.streakPx).toBe(0)
    expect(p.blueShift).toBe(0)
    expect(p.tunnel).toBe(false)
  })
  it('warp_10_short_streaks', () => {
    const p = warpProfile(10)
    expect(p.streakPx).toBeGreaterThanOrEqual(2)
    expect(p.streakPx).toBeLessThanOrEqual(5)
    expect(Math.abs(p.blueShift - 0.15)).toBeLessThanOrEqual(0.02)
  })
  it('warp_100_long_streaks', () => {
    const p = warpProfile(100)
    expect(p.streakPx).toBeGreaterThanOrEqual(50)
    expect(p.streakPx).toBeLessThanOrEqual(200)
    expect(Math.abs(p.blueShift - 0.6)).toBeLessThanOrEqual(0.05)
    expect(Math.abs(p.redShift + 0.3)).toBeLessThanOrEqual(0.05)
    expect(p.tunnel).toBe(true)
  })
  it('warp_1000_tunnel', () => {
    const p = warpProfile(1000)
    expect(p.singlePoint).toBe(true)
    expect(p.rippleAmplitudePx).toBe(2)
    expect(p.rippleHz).toBe(0.5)
  })
})
