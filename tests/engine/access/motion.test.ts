/**
 * @file motion.test.ts
 * @description CITY-ACCESS-R001.1: the motion policy calms the moving
 * presentations — the mode-change fade, the cinematic refusal, the rain at a
 * quarter of the tier count — and leaves the simulation, and its digests,
 * untouched.
 */
// spec: CITY-ACCESS-R001.1
import { describe, expect, it, vi } from 'vitest'
import { FULL_MOTION, motionPolicy } from '../../../src/engine/access/motion'
import type { CameraPose } from '../../../src/engine/avatar/cameraRig'
import { createCameraRig } from '../../../src/engine/avatar/cameraRig'
import { REDUCED_MOTION, CinematicMachine, type CinematicPath } from '../../../src/engine/avatar/cameras/cinematic'
import { RAIN_STREAKS, rainStreaks, renderWeather, type WeatherSinks, type WeatherView } from '../../../src/engine/render/weather'
import { startHeadlessCity } from '../../support/headlessCity'

// The vitest fixture world seed: the seed the shipped world was generated
// under, named here so the rig's coast queries read the fixture world.
const SEED = 20261120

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

function poseAt(x: number, z: number): CameraPose {
  return { position: [x, 5, z], quaternion: [0, 0, 0, 1] }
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

/**
 * One 600-tick demo run at seed 42. With `calm`, the presentation consumers
 * read the policy while the city runs — the camera rig fades, the weather
 * renderer calms the rain — and the simulation never sees any of it.
 */
async function digestPass(calm: boolean): Promise<string[]> {
  const city = await startHeadlessCity({ seed: 42, startTimeS: 8 * 3600, speed: 1 })
  if (calm) {
    const policy = motionPolicy({ mountOption: true })
    const rig = createCameraRig(poseAt(0, 0), SEED, policy)
    const { sinks } = recordingSinks()
    const rain: WeatherView = { state: 'Rain', from: 'Rain', alpha: 1 }
    rig.tweenTo(poseAt(30, 0), 1000)
    await city.runTo(600, () => {
      rig.update(50)
      renderWeather(rain, 'high', sinks, policy)
    })
  } else {
    await city.runTo(600)
  }
  return city.digests.filter((d) => d.tick <= 600).map((d) => `${d.tick}:${d.digest}`)
}

describe('CITY-ACCESS-R001.1', () => {
  it('reduced_motion_calms_presentation_only', async () => {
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

    // A mode change fades in 0.2 s: the requested 1000 ms tween runs 200 ms
    // in total — half out, half in — the pose landing at the swap.
    const rig = createCameraRig(poseAt(0, 0), SEED, policy)
    let swaps = 0
    rig.tweenTo(poseAt(30, 0), 1000, { onSwap: () => {
      swaps += 1
    } })
    rig.update(100)
    expect(swaps).toBe(1)
    expect(rig.pose.position[0]).toBe(30)
    expect(rig.tweening).toBe(true)
    rig.update(100)
    expect(rig.tweening).toBe(false)
    expect(rig.fade).toBe(1)
    // Without a policy the rig keeps CITY-AVATAR-R002: the 1000 ms move
    // tween runs 1000 ms and never fades.
    const plain = createCameraRig(poseAt(0, 0), SEED)
    plain.tweenTo(poseAt(30, 0), 1000)
    plain.update(999)
    expect(plain.tweening).toBe(true)
    expect(plain.fade).toBe(1)
    plain.update(1)
    expect(plain.tweening).toBe(false)
    expect(plain.pose.position[0]).toBe(30)

    // The cinematic camera cannot start under the policy.
    const cinematic = new CinematicMachine({ reducedMotion: policy.reducedMotion })
    const path: CinematicPath = [{ pose: poseAt(10, 10), durationMs: 1000 }]
    expect(cinematic.transition('Play', path)).toEqual({ ok: false, error: REDUCED_MOTION })
    expect(cinematic.state).toBe('Off')

    // Rain drops to 25% of the tier count, and the frame loop still starts it.
    const rain: WeatherView = { state: 'Rain', from: 'Rain', alpha: 1 }
    expect(rainStreaks(rain, 'high', policy)).toBe(RAIN_STREAKS.high / 4)
    expect(rainStreaks(rain, 'medium', policy)).toBe(RAIN_STREAKS.medium / 4)
    expect(rainStreaks(rain, 'high')).toBe(RAIN_STREAKS.high)
    const { sinks, seen } = recordingSinks()
    renderWeather(rain, 'high', sinks, policy)
    expect(seen.raining).toBe(true)

    // The simulation is unchanged: the 600-tick digests are equal with the
    // policy on or off, the policy having fed only the presentation.
    const withCalm = await digestPass(true)
    const without = await digestPass(false)
    expect(without).toHaveLength(6)
    expect(withCalm).toEqual(without)
  })
})
