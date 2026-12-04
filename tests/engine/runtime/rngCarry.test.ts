// spec: CITY-RUNTIME-R002.1
/**
 * @file rngCarry.test.ts
 * @description CITY-RUNTIME-R002.1 — the step carries the generator state
 * in `SimState.rng` and restores it before running, so every draw inside the
 * step is a function of the carried state and nothing else. The tests boot
 * through the same `bootWorld` the worker uses, so the world and the carried
 * generator are the run's own, exactly as in the worker.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import { setActivity, simRandom, simRandomState } from '../../../src/engine/core/sim'
import { bootWorld } from '../../../src/engine/runtime/replay'
import { step, type SimState } from '../../../src/engine/runtime/step'

const TICK_MS = 50

function boot(seed = 42): void {
  bootWorld(seed, null, { timeOfDayS: 9 * 3600 })
  setActivity('demo')
}

describe('CITY-RUNTIME-R002.1 — the generator state rides the step', () => {
  beforeEach(() => boot())

  it('the step carries the generator state after it runs', () => {
    const state: SimState = { tick: 0, timeMs: 0, speed: 1, rng: simRandomState() }
    const next = step(state, [], TICK_MS, 1)
    expect(next.tick).toBe(1)
    expect(next.timeMs).toBe(TICK_MS)
    // A live tick spawns characters (R092), so the carried state advanced.
    expect(next.rng).not.toBe(state.rng)
  })

  it('a step is a pure function of its carried state', () => {
    const state: SimState = { tick: 0, timeMs: 0, speed: 1, rng: simRandomState() }
    const a = step(state, [], TICK_MS, 1)
    boot()
    const b = step(state, [], TICK_MS, 1)
    expect(b).toEqual(a)
  })

  it('a step restores the generator to the carried state, not to the previous stream', () => {
    const bootRng = simRandomState()
    // Warm the live stream so it drifts well away from the carried boot state.
    for (let i = 0; i < 5; i++) simRandom()
    // The step must restore the carried state: identical to a fresh boot.
    const state: SimState = { tick: 0, timeMs: 0, speed: 1, rng: bootRng }
    const a = step(state, [], TICK_MS, 1)
    boot()
    const b = step(state, [], TICK_MS, 1)
    expect(b).toEqual(a)
  })

  it('carrying the state forward keeps every step on the same stream', () => {
    const s0: SimState = { tick: 0, timeMs: 0, speed: 1, rng: simRandomState() }
    // Same world, continuous run: s0 -> s1 -> s2.
    const s1 = step(s0, [], TICK_MS, 1)
    const s2 = step(s1, [], TICK_MS, 1)
    // Fresh world, same two ticks: the two paths must agree exactly.
    boot()
    const s0b: SimState = { tick: 0, timeMs: 0, speed: 1, rng: simRandomState() }
    const s1b = step(s0b, [], TICK_MS, 1)
    const s2b = step(s1b, [], TICK_MS, 1)
    expect(s1b).toEqual(s1)
    expect(s2b).toEqual(s2)
  })
})
