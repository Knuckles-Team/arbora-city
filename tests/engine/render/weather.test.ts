/**
 * @file weather.test.ts
 * @description CITY-RENDER-R002.3: the weather machine, its seeded schedule inside `SimState`, and rain through the one
 * particle system.
 */
// spec: CITY-RENDER-R002.3
import { describe, expect, it } from 'vitest'
import { simStateDigest } from '../../../src/engine/runtime/digest'
import { createSimState, step } from '../../../src/engine/runtime/step'
import {
  BLEND_S,
  CHANGE_MAX_S,
  CHANGE_MIN_S,
  createWeather,
  IllegalWeatherTransition,
  rainStreaks,
  renderWeather,
  stepWeather,
  transitionWeather,
  WEATHER_EDGES,
  WEATHER_STATES,
  weatherView,
  type WeatherSim,
  type WeatherState,
} from '../../../src/engine/render/weather'

/** The first `count` changes of the seeded schedule at `seed`, stepping the machine once per game minute. */
function schedule(seed: number, count: number): { atS: number; to: WeatherState }[] {
  let w: WeatherSim = createWeather(seed)
  const out: { atS: number; to: WeatherState }[] = []
  for (let gameS = 0; out.length < count; gameS += 60) {
    const next = stepWeather(w, gameS, null)
    if (next.changes > w.changes) out.push({ atS: gameS, to: next.state })
    w = next
  }
  return out
}

describe('the weather machine', () => {
  // spec: CITY-RENDER-R002.3
  it('every_edge_seeded_schedule_and_rain_tiers', () => {
    // The 8 legal edges hold and the 8 other pairs of the 16 raise.
    let legal = 0
    let illegal = 0
    for (const from of WEATHER_STATES) {
      for (const to of WEATHER_STATES) {
        if (WEATHER_EDGES[from].includes(to)) {
          expect(transitionWeather(from, to)).toBe(to)
          legal++
        } else {
          expect(() => transitionWeather(from, to)).toThrow(IllegalWeatherTransition)
          illegal++
        }
      }
    }
    expect([legal, illegal]).toEqual([8, 8])

    // Seed 42 gives the same 10 changes twice, each drawn 20 to 40 game minutes after the last.
    const first = schedule(42, 10)
    expect(schedule(42, 10)).toEqual(first)
    expect(schedule(43, 10)).not.toEqual(first)
    let last = 0
    for (const change of first) {
      const gap = change.atS - last
      expect(gap).toBeGreaterThanOrEqual(CHANGE_MIN_S - 60)
      expect(gap).toBeLessThanOrEqual(CHANGE_MAX_S + 60 + BLEND_S)
      last = change.atS
    }
    // Every change follows a legal edge.
    let at: WeatherState = 'Clear'
    for (const change of first) {
      expect(WEATHER_EDGES[at]).toContain(change.to)
      at = change.to
    }

    // Rain streak counts follow the tier: none on low, 6000 on medium, 12000 on high, scaled by the blend.
    const rain = { state: 'Rain', from: 'Overcast', alpha: 1 } as const
    expect([rainStreaks(rain, 'low'), rainStreaks(rain, 'medium'), rainStreaks(rain, 'high')]).toEqual([0, 6000, 12000])
    expect(rainStreaks({ state: 'Rain', from: 'Overcast', alpha: 0.5 }, 'high')).toBe(6000)
    expect(rainStreaks({ state: 'Overcast', from: 'Rain', alpha: 0.25 }, 'medium')).toBe(4500)
    expect(rainStreaks({ state: 'Fog', from: 'Clear', alpha: 1 }, 'high')).toBe(0)

    // The frame draws it through the one particle system and the road material.
    const calls: unknown[] = []
    const sinks = {
      setRaining: (v: boolean) => calls.push(['raining', v]),
      setRainRate: (v: number) => calls.push(['rate', v]),
      setRoadWet: (r: number, d: number) => calls.push(['road', r, d]),
    }
    renderWeather(rain, 'high', sinks)
    renderWeather({ state: 'Clear', from: 'Clear', alpha: 1 }, 'high', sinks)
    renderWeather(rain, 'low', sinks)
    expect(calls).toEqual([
      ['raining', true], ['rate', 67], ['road', 0.25, 0.8],
      ['raining', false], ['rate', 1], ['road', 0.95, 1],
      ['raining', false], ['rate', 1], ['road', 0.25, 0.8],
    ])
  })

  // spec: CITY-RENDER-R002.3
  it('the_weather_lives_in_sim_state_and_the_digest', () => {
    const run = (target: WeatherState | null) => {
      let state = createSimState(42)
      for (let tick = 0; tick < 200; tick++) state = step(state, [{ type: 'weather', gameS: tick * 7.2, target }], 50)
      return state
    }
    const calm = run(null)
    const pushed = run('Rain')
    // The state is part of the next state `step` returns, and the same inputs give the same digest.
    expect(pushed.weather.state).toBe('Rain')
    expect(simStateDigest(run('Rain'))).toBe(simStateDigest(pushed))
    expect(simStateDigest(calm)).not.toBe(simStateDigest(pushed))
    // The input state is not changed by a step.
    const before = createSimState(42)
    step(before, [{ type: 'weather', gameS: 100, target: 'Overcast' }], 50)
    expect(before.weather).toEqual(createWeather(42))
    // The view blends over 30 game seconds.
    const view = weatherView(pushed.weather, pushed.weather.blendStartS + BLEND_S / 2)
    expect(view.alpha).toBe(0.5)
  })
})
