// spec: CITY-RUNTIME-R001.1
/**
 * @file tick.test.ts
 * @description The fixed-step accumulator of the simulation worker
 * (CITY-RUNTIME-R001.1): 1000 ms of fake time runs exactly 20 steps, a 400 ms
 * stall runs 5 steps and counts 3 overrun ticks, the whole queue applies once
 * per wake, and the main thread never calls `step`. The accumulator is
 * driven with fake time and an injected step so the numbers are exact.
 */
import { describe, expect, it, vi } from 'vitest'
import { TICK_MS, MAX_CATCHUP_TICKS, MAX_ENTITIES, SIM_TICK_HZ, PHYSICS_SUBSTEPS } from '../../../src/engine/runtime/constants'
import { createSimWorkerState, wakeSimWorker, handleSimMessage } from '../../../src/engine/runtime/sim.worker'
import { startSim, type SimWorkerLike } from '../../../src/engine/runtime/simClient'
import { resetSim } from '../../../src/engine/core/sim'
import { mountCity } from '../../../src/engine/index'
import { createDemoSource } from '../../../src/source/index'

const { stepSpy } = vi.hoisted(() => ({
  stepSpy: vi.fn((state: { tick: number; timeMs: number }) => ({ tick: state.tick + 1, timeMs: state.timeMs + TICK_MS })),
}))
vi.mock('../../../src/engine/runtime/step', () => ({ step: stepSpy }))

describe('constants', () => {
  it('exports the fixed tick constants of the spec', () => {
    expect(SIM_TICK_HZ).toBe(20)
    expect(TICK_MS).toBe(50)
    expect(PHYSICS_SUBSTEPS).toBe(3)
    expect(MAX_CATCHUP_TICKS).toBe(5)
    expect(MAX_ENTITIES).toBe(16384)
  })
})

describe('accumulator', () => {
  // spec: CITY-RUNTIME-R001.1
  it('1000 ms of fake time runs exactly 20 steps', () => {
    const state = createSimWorkerState(42, 0, 1)
    const steps = vi.fn((_n: number) => 0)
    const fakeStep = () => ({ tick: state.tick + 1, timeMs: state.timeMs + TICK_MS, rng: state.rng })
    let now = 0
    for (let i = 0; i < 20; i++) {
      now += 50
      const result = wakeSimWorker(state, now, { stepFn: fakeStep })
      steps(result.stepsRun)
    }
    expect(state.steps).toBe(20)
    expect(state.tick).toBe(20)
    expect(state.overrunTicks).toBe(0)
    expect(steps.mock.calls.map(([n]) => n)).toEqual(Array(20).fill(1))
  })

  it('a 400 ms stall runs 5 steps and counts 3 overrun ticks', () => {
    const state = createSimWorkerState(42, 0, 1)
    const fakeStep = () => ({ tick: state.tick + 1, timeMs: state.timeMs + TICK_MS, rng: state.rng })
    const result = wakeSimWorker(state, 400, { stepFn: fakeStep })
    expect(result.stepsRun).toBe(5)
    expect(result.overrunDropped).toBe(3)
    expect(state.steps).toBe(5)
    expect(state.overrunTicks).toBe(3)
  })

  it('a wake past the cap drops the remainder and keeps counting it', () => {
    const state = createSimWorkerState(42, 0, 1)
    const fakeStep = () => ({ tick: state.tick + 1, timeMs: state.timeMs + TICK_MS, rng: state.rng })
    // Two consecutive stalls of 400 ms each.
    wakeSimWorker(state, 400, { stepFn: fakeStep })
    const second = wakeSimWorker(state, 800, { stepFn: fakeStep })
    expect(second.stepsRun).toBe(5)
    expect(second.overrunDropped).toBe(3)
    expect(state.overrunTicks).toBe(6)
    expect(state.accumulatorMs).toBe(0)
  })

  it('the queue applies once per wake, to the first step of the wake', () => {
    const state = createSimWorkerState(42, 0, 1)
    const seen: string[] = []
    const fakeStep = vi.fn((_state: { tick: number; timeMs: number; rng: number }, inputs: ReadonlyArray<{ kind: string }>) => {
      for (const input of inputs) seen.push(input.kind)
      return { tick: 1, timeMs: 1, rng: 0 }
    })
    const event = { seq: 1, at: 1, tick: 1, stream: 'events', kind: 'alert', state: 'firing', subject: { role: 'r', server: 's' }, attrs: {}, provenance: 'demo' } as const
    state.queue.push({ kind: 'events', payload: { substep: 0, events: [event] } })
    wakeSimWorker(state, 50, { stepFn: fakeStep })
    expect(seen).toEqual(['events'])
    expect(state.queue).toHaveLength(0)
  })

  it('the queued interval of wakes never applies the same queue twice', () => {
    const state = createSimWorkerState(42, 0, 1)
    const fakeStep = () => ({ tick: state.tick + 1, timeMs: state.timeMs + TICK_MS, rng: state.rng })
    state.queue.push({ kind: 'events', payload: { substep: 0, events: [] } })
    wakeSimWorker(state, 50, { stepFn: fakeStep })
    wakeSimWorker(state, 100, { stepFn: fakeStep })
    expect(state.queue).toHaveLength(0)
    expect(state.steps).toBe(2)
  })
})

describe('messages', () => {
  // spec: CITY-RUNTIME-R001.1
  it('handles input, events, clock, returnBuffer and dispose', () => {
    const state = createSimWorkerState(42, 1000, 1)
    handleSimMessage(state, { type: 'input', payload: { substep: 0, action: { type: 'setActivity', mode: 'demo' } } })
    expect(state.queue).toHaveLength(1)
    expect(state.queue[0].kind).toBe('input')

    handleSimMessage(state, { type: 'events', batch: { events: [] } })
    expect(state.queue).toHaveLength(2)

    handleSimMessage(state, { type: 'clock', action: 'speed', speed: 4 })
    expect(state.speed).toBe(4)
    handleSimMessage(state, { type: 'clock', action: 'pause' })
    expect(state.speed).toBe(0)
    handleSimMessage(state, { type: 'clock', action: 'resume' })
    expect(state.speed).toBe(1)

    // returnBuffer is honestly a no-op until the pool lands (R001.3).
    const result = handleSimMessage(state, { type: 'returnBuffer', buffer: new ArrayBuffer(8) })
    expect(result.disposed).toBe(false)

    const before = state.machine.state()
    const last = handleSimMessage(state, { type: 'dispose' })
    expect(last.disposed).toBe(true)
    expect(state.machine.state()).toBe('Disposed')
    expect(before).toBe('Running')
  })
})

describe('simClient', () => {
  it('startSim posts the init command and forwards send and dispose', () => {
    const posted: unknown[] = []
    const worker: SimWorkerLike = {
      onmessage: null,
      onerror: null,
      postMessage: (message) => posted.push(message),
      terminate: () => posted.push({ terminated: true }),
    }
    const client = startSim({ seed: 42, timeOfDayS: 32400, speed: 2, createWorker: () => worker })
    expect(posted).toEqual([
      { type: 'init', seed: 42, timeOfDayS: 32400, speed: 2, layout: undefined, fleet: undefined },
    ])
    client.send({ type: 'clock', action: 'speed', speed: 4 })
    expect(posted[1]).toEqual({ type: 'clock', action: 'speed', speed: 4 })
    client.dispose()
    expect(posted[2]).toEqual({ terminated: true })
  })
})

describe('main thread never steps', () => {
  // spec: CITY-RUNTIME-R001.1
  it('a spy on step in the main module graph records 0 calls', async () => {
    const container = document.createElement('div')
    document.body.append(container)
    const pending = new Set<number>()
    let next = 1
    vi.stubGlobal('requestAnimationFrame', (_cb: FrameRequestCallback) => {
      const id = next++
      pending.add(id)
      return id
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => pending.delete(id))
    const originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string, ...rest: unknown[]) {
      if (contextId !== '2d') return null
      return (originalGetContext as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext

    const handle = mountCity(container, { source: createDemoSource(7), kitBaseUrl: '/k', seed: 7 })
    await vi.waitFor(() => {
      expect(handle.getState().status).toBe('ready')
    })
    expect(stepSpy).not.toHaveBeenCalled()

    handle.dispose()
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.unstubAllGlobals()
    container.remove()
    resetSim()
  })
})
