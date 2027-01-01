/**
 * @file motion.test.ts
 * @description CITY-ACCESS-R001.1: the motion policy follows the system
 * query, the mount option and the setting, and the rain falls to a quarter of
 * the tier count.
 */
// spec: CITY-ACCESS-R001.1
import { describe, expect, it, vi } from 'vitest'
import { FULL_MOTION, motionPolicy } from '../../../src/engine/access/motion'
import { RAIN_STREAKS, rainStreaks, renderWeather, type WeatherSinks, type WeatherView } from '../../../src/engine/render/weather'

const QUERY = '(prefers-reduced-motion: reduce)'

/** Replace window.matchMedia so the reduced-motion query matches or not. */
function stubQuery(matches: boolean): void {
  window.matchMedia = ((query: string) => ({
    matches: query === QUERY && matches,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

/** Weather sinks that record what the frame loop would have been given. */
function recordingSinks(): { sinks: WeatherSinks; seen: { raining: boolean; rate: number; roughness: number } } {
  const seen = { raining: false, rate: 0, roughness: 1 }
  const sinks: WeatherSinks = {
    setRaining: (raining) => {
      seen.raining = raining
    },
    setRainRate: (rate) => {
      seen.rate = rate
    },
    setRoadWet: (roughness) => {
      seen.roughness = roughness
    },
  }
  return { sinks, seen }
}

describe('CITY-ACCESS-R001.1', () => {
  it('reduced_motion_calms_presentation_only', () => {
    // The query on: the policy resolves to the calmed presentation.
    stubQuery(true)
    const policy = motionPolicy({})
    expect(policy.reducedMotion).toBe(true)
    expect(policy.fadeMs).toBe(200)
    expect(policy.rainFraction).toBe(0.25)
    expect(policy.shakeScale).toBe(0)
    expect(policy.steadyBeacon).toBe(true)
    expect(policy.instantSwitches).toBe(true)

    // The mount option and the setting are the other two sources; with the
    // query off and neither input, full motion stands.
    expect(motionPolicy({ mountOption: true }).reducedMotion).toBe(true)
    expect(motionPolicy({ setting: true }).reducedMotion).toBe(true)
    stubQuery(false)
    expect(motionPolicy({})).toBe(FULL_MOTION)
    expect(motionPolicy({}).rainFraction).toBe(1)
    stubQuery(true)

    // Rain drops to 25% of the tier count, and the frame loop still starts it.
    const rain: WeatherView = { state: 'Rain', from: 'Rain', alpha: 1 }
    expect(rainStreaks(rain, 'high', policy)).toBe(RAIN_STREAKS.high / 4)
    expect(rainStreaks(rain, 'medium', policy)).toBe(RAIN_STREAKS.medium / 4)
    expect(rainStreaks(rain, 'high')).toBe(RAIN_STREAKS.high)
    const { sinks, seen } = recordingSinks()
    renderWeather(rain, 'high', sinks, policy)
    expect(seen.raining).toBe(true)
  })
})
