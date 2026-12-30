// spec: CITY-RENDER-R002.1
/**
 * @file sky.test.ts
 * @description CITY-RENDER-R002.1: one physical sky for views without WebGPU — each weather sets its turbidity
 * and fog density, Rayleigh is 1.0 by day and 3.0 when the sun is below 0 degrees, the scene fog is a FogExp2
 * in the sky's horizon colour, and one environment bake runs per 15 game minutes or per weather change:
 * 60 game minutes bake the environment 4 times.
 */
import { Color, FogExp2 } from 'three'
import { describe, expect, it } from 'vitest'
import { createSky, skySettingsFor } from '../../../src/engine/render/sky'
import { SCENE_COLORS } from '../../../src/engine/scene3d/palette'
import { WEATHER_STATES, type WeatherView } from '../../../src/engine/render/weather'

const view = (state: WeatherView['state']): WeatherView => ({ state, from: state, alpha: 1 })

describe('CITY-RENDER-R002.1 one physical sky', () => {
  it('turbidity_fog_and_env_bake_follow_weather_and_time', () => {
    // Each weather sets its turbidity and fog density.
    const table: Record<WeatherView['state'], { turbidity: number; fogDensity: number }> = {
      Clear: { turbidity: 2, fogDensity: 0.00015 },
      Overcast: { turbidity: 6, fogDensity: 0.0004 },
      Rain: { turbidity: 8, fogDensity: 0.0012 },
      Fog: { turbidity: 10, fogDensity: 0.004 },
    }
    for (const state of WEATHER_STATES) {
      const s = skySettingsFor(43200, view(state))
      expect(s.turbidity, `${state} turbidity`).toBe(table[state].turbidity)
      expect(s.fogDensity, `${state} fog density`).toBe(table[state].fogDensity)
    }

    // Rayleigh is 1.0 by day and 3.0 when the sun is below 0 degrees, and the
    // sun direction of R002.2 points up by day and below the horizon at night.
    const noon = skySettingsFor(43200, view('Clear'))
    const midnight = skySettingsFor(0, view('Clear'))
    expect(noon.rayleigh).toBe(1.0)
    expect(midnight.rayleigh).toBe(3.0)
    expect(noon.sun.y).toBeGreaterThan(0)
    expect(midnight.sun.y).toBeLessThan(0)

    // The sky drives the scene fog: a FogExp2 in the sky's horizon colour —
    // the day horizon by day, the night horizon when the sun is below 0 degrees.
    const sky = createSky()
    sky.update(43200, view('Rain'))
    expect(sky.fog).toBeInstanceOf(FogExp2)
    expect(sky.fog.density).toBe(0.0012)
    expect(sky.fog.color.getHex()).toBe(new Color(SCENE_COLORS['tropical-sky'].hex).getHex())
    sky.update(0, view('Clear'))
    expect(sky.fog.color.getHex()).toBe(new Color(SCENE_COLORS['sky-night'].hex).getHex())

    // 60 game minutes bake the environment 4 times: the first update bakes,
    // then one bake every 15 game minutes — the 60th minute falls short of
    // the next one.
    let bakes = 0
    const sched = createSky({ bake: () => bakes++ })
    for (let minute = 1; minute <= 60; minute++) sched.update(minute * 60, view('Clear'))
    expect(bakes).toBe(4)

    // A weather change bakes at once, between the schedule bakes.
    let changed = 0
    const weatherSky = createSky({ bake: () => changed++ })
    weatherSky.update(1000, view('Clear'))
    expect(changed).toBe(1)
    weatherSky.update(1100, view('Clear'))
    expect(changed).toBe(1) // no weather change and not due: no bake
    weatherSky.update(1200, view('Rain'))
    expect(changed).toBe(2) // the weather change bakes at once
  })
})