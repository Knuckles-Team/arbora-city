// spec: CITY-WARP-R002.4
// spec: CITY-WARP-R002.2
// spec: CITY-WARP-R002.1
import { describe, expect, it } from 'vitest'
import {
  beginDeceleration, blueShiftFor, createConvergenceTracker, decelerate, streakLength, warpProfile,
} from '../../../src/engine/warp/warpPass.js'

describe('CITY-WARP-R002 warp parameters', () => {
  it('convergence_follows_heading', () => {
    const tracker = createConvergenceTracker(0)
    let yaw = 0
    for (let i = 0; i < 6; i++) yaw = tracker.convergencePoint(Math.PI / 2, 0.1 / 6)
    const errDeg = (Math.abs(Math.PI / 2 - yaw) * 180) / Math.PI
    expect(errDeg).toBeLessThanOrEqual(2)
    expect(tracker.convergencePoint(-Math.PI / 2 + 0.01, 1)).toBeGreaterThan(-Math.PI) // shortest-arc wrap, no spin
  })

  it('streak_length_curve', () => {
    expect(Math.abs(streakLength(10) - 5) / 5).toBeLessThanOrEqual(0.02)
    expect(Math.abs(streakLength(100) - 100) / 100).toBeLessThanOrEqual(0.02)
    expect(Math.abs(streakLength(1000) - 500) / 500).toBeLessThanOrEqual(0.02)
    expect(streakLength(1)).toBe(0)
    expect(streakLength(5000)).toBe(500)
    expect(blueShiftFor(100)).toBeCloseTo(0.6, 10)
    expect(blueShiftFor(1000)).toBeLessThanOrEqual(warpProfile(1000).blueShift)
    expect(blueShiftFor(10)).toBeLessThan(blueShiftFor(100))
  })

  it('exit_over_two_seconds', () => {
    let s = beginDeceleration(warpProfile(100))
    let prev = s.streakPx
    const dt = 1 / 60
    let t = 0
    let zeroAt = -1
    while (t < 2.5) {
      s = decelerate(s, dt)
      t += dt
      expect(s.streakPx).toBeLessThanOrEqual(prev)
      expect(s.streakPx).toBeGreaterThanOrEqual(0)
      if (zeroAt < 0 && s.streakPx === 0) zeroAt = t
      prev = s.streakPx
    }
    expect(Math.abs(zeroAt - 2)).toBeLessThanOrEqual(0.05)
    expect(s.blueShift).toBe(0)
  })
})
