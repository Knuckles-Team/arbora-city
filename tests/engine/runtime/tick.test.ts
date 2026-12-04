/**
 * @file tick.test.ts
 * @description CITY-RUNTIME-R001.1: the worker steps on a fixed 20 Hz tick.
 */
// spec: CITY-RUNTIME-R001.1
import { describe, expect, it, vi } from 'vitest'

const mainThreadSteps = vi.hoisted(() => ({ calls: 0, tickSim: 0 }))
vi.mock('../../../src/engine/core/sim', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../../src/engine/core/sim')>()
  return {
    ...original,
    tickSim: (...args: Parameters<typeof original.tickSim>) => {
      mainThreadSteps.tickSim++
      return original.tickSim(...args)
    },
  }
})
vi.mock('../../../src/engine/runtime/step', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../../src/engine/runtime/step')>()
  return {
    ...original,
    step: (...args: Parameters<typeof original.step>) => {
      mainThreadSteps.calls++
      return original.step(...args)
    },
  }
})

import { MAX_CATCHUP_TICKS, MAX_ENTITIES, PHYSICS_SUBSTEPS, SIM_TICK_HZ, TICK_MS } from '../../../src/engine/runtime/constants'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { createSimHost } from '../../../src/engine/runtime/sim.worker'
import { startSim, type SimWorkerLike } from '../../../src/engine/runtime/simClient'
import type { step as StepFn } from '../../../src/engine/runtime/step'
import * as runtimeModule from '../../../src/engine/core/runtime'

const noEngines = { loadEngines: async () => [{ id: 'jolt' as const, reason: 'fetch' as const }, { id: 'recast' as const, reason: 'fetch' as const }] }

/** A host whose step is a spy; `calls` counts what the worker loop ran. */
const makeHost = async () => {
  const calls: number[] = []
  const spy: typeof StepFn = (state) => {
    calls.push(state.tick)
    return { ...state, tick: state.tick + 1 }
  }
  const posted: SimMessage[] = []
  // The physics world needs the engine; this test runs with the refused-physics path, which leaves no host.
  const host = createSimHost((m) => posted.push(m), { step: spy, makeHost: () => ({ actors: [], worlds: [] }), ...noEngines })
  await host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 8 * 3600, speed: 1 })
  return { host, calls, posted }
}

describe('the fixed tick', () => {
  // spec: CITY-RUNTIME-R001.1
  it('fixed_tick_catchup_cap_and_no_main_thread_step', async () => {
    expect([SIM_TICK_HZ, TICK_MS, PHYSICS_SUBSTEPS, MAX_CATCHUP_TICKS, MAX_ENTITIES]).toEqual([20, 50, 3, 5, 16384])

    // The main module graph never calls `step`: starting the worker through the client and the runtime's
    // module in the graph leaves the spy at zero.
    expect(typeof runtimeModule.createCityRuntime).toBe('function')
    const sent: unknown[] = []
    const stub: SimWorkerLike = { postMessage: (m) => sent.push(m), addEventListener: () => {}, terminate: () => {} }
    const client = startSim({ seed: 42, mode: 'demo', startTimeS: 0, speed: 1 }, () => stub)
    client.send({ type: 'input', input: { type: 'dispatch' } })
    client.dispose()
    expect(sent.length).toBe(3)
    expect(mainThreadSteps.calls).toBe(0)
    expect(mainThreadSteps.tickSim).toBe(0)

    // 1000 ms of fake time, woken every 10 ms, runs exactly 20 steps.
    const steady = await makeHost()
    for (let t = 0; t <= 1000; t += 10) steady.host.wake(t)
    expect(steady.calls.length).toBe(20)
    expect(steady.host.overrunTicks).toBe(0)

    // A 400 ms stall runs 5 steps and counts the 3 overrun ticks it dropped.
    const stalled = await makeHost()
    stalled.host.wake(0)
    expect(stalled.host.wake(400)).toBe(5)
    expect(stalled.calls.length).toBe(5)
    expect(stalled.host.overrunTicks).toBe(3)
    // The remainder was dropped, not carried: the next 50 ms runs one step.
    expect(stalled.host.wake(450)).toBe(1)

    // A stall of the display frames leaves the worker's tick count unchanged: the worker is woken by its own timer, so
    // 2 s with no frame at all still runs 40 ticks, and the city clock moved with them.
    const display = await makeHost()
    for (let t = 0; t <= 2000; t += 50) display.host.wake(t)
    expect(display.calls.length).toBe(40)
    expect(display.host.cityTick).toBe(40)

    // At speed 4 the same 1000 ms reaches city tick 80.
    const fast = await makeHost()
    await fast.host.handle({ type: 'speed', value: 4 })
    for (let t = 0; t <= 1000; t += 50) fast.host.wake(t)
    expect(fast.host.cityTick).toBe(80)

  })
})
