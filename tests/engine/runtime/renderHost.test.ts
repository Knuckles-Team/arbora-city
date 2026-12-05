/**
 * @file renderHost.test.ts
 * @description CITY-RUNTIME-R001.5: the render runs in a worker on an
 * offscreen canvas where it can. The 11 table edges reach their targets;
 * the other 24 pairs raise `IllegalRenderHostTransition`; a stub without
 * `OffscreenCanvas` selects `MainRender`; a worker that never answers
 * `ready` within 3000 ms fails to `MainRender`; a `noGpu` reply mounts
 * `Schematic`.
 */
// spec: CITY-RUNTIME-R001.5
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  IllegalRenderHostTransition,
  RENDER_HOST_EVENTS,
  RENDER_HOST_STATES,
  RENDER_READY_TIMEOUT_MS,
  RenderHostMachine,
  startRenderHost,
  type RenderCommand,
  type RenderHostEventType,
  type RenderHostState,
  type RenderMessage,
  type RenderWorkerLike,
} from '../../../src/engine/runtime/renderHost'

/** The 11 table edges of the row (CITY-RUNTIME-R001.5). */
const EDGES = [
  ['Probing', 'WorkerOk', 'WorkerRender'],
  ['Probing', 'WorkerUnsupported', 'MainRender'],
  ['Probing', 'NoGpu', 'Schematic'],
  ['WorkerRender', 'WorkerFailed', 'MainRender'],
  ['WorkerRender', 'ContextLost', 'Schematic'],
  ['MainRender', 'ContextLost', 'Schematic'],
  ['Schematic', 'ContextRestored', 'MainRender'],
  ['Probing', 'Dispose', 'Disposed'],
  ['WorkerRender', 'Dispose', 'Disposed'],
  ['MainRender', 'Dispose', 'Disposed'],
  ['Schematic', 'Dispose', 'Disposed'],
] as const

/** The legal path from `Probing` to one state. */
const PATH_TO: Readonly<Record<RenderHostState, readonly RenderHostEventType[]>> = {
  Probing: [],
  WorkerRender: ['WorkerOk'],
  MainRender: ['WorkerUnsupported'],
  Schematic: ['NoGpu'],
  Disposed: ['Dispose'],
}

/** A stand-in `Worker`: it records the commands and the listeners. */
function stubWorker(): { worker: RenderWorkerLike; posted: RenderCommand[]; listeners: Array<(event: { data: RenderMessage }) => void>; counts: { terminated: number } } {
  const posted: RenderCommand[] = []
  const listeners: Array<(event: { data: RenderMessage }) => void> = []
  const counts = { terminated: 0 }
  const worker: RenderWorkerLike = {
    postMessage: (message: RenderCommand) => {
      posted.push(message)
    },
    addEventListener: (_type: 'message', listener: (event: { data: RenderMessage }) => void) => {
      listeners.push(listener)
    },
    terminate: () => {
      counts.terminated += 1
    },
  }
  return { worker, posted, listeners, counts }
}

describe('the render host machine', () => {
  let originalTransfer: typeof HTMLCanvasElement.prototype.transferControlToOffscreen | undefined
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext | undefined

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalTransfer === undefined) delete (HTMLCanvasElement.prototype as unknown as Record<string, unknown>)['transferControlToOffscreen']
    else HTMLCanvasElement.prototype.transferControlToOffscreen = originalTransfer
    if (originalGetContext !== undefined) HTMLCanvasElement.prototype.getContext = originalGetContext
    document.body.innerHTML = ''
  })

  // spec: CITY-RUNTIME-R001.5
  it('every_edge_and_every_illegal_pair', async () => {
    // The five states, the seven events and the ready timeout.
    expect(RENDER_HOST_STATES).toHaveLength(5)
    expect(RENDER_HOST_EVENTS).toHaveLength(7)
    expect(RENDER_READY_TIMEOUT_MS).toBe(3000)

    // The 11 table edges reach their targets; the other 24 pairs raise
    // IllegalRenderHostTransition and leave the state untouched.
    const legal = new Set(EDGES.map(([state, event]) => `${state}:${event}`))
    let edges = 0
    let illegal = 0
    for (const state of RENDER_HOST_STATES) {
      for (const event of RENDER_HOST_EVENTS) {
        const machine = new RenderHostMachine()
        for (const step of PATH_TO[state]) machine.transition({ type: step })
        expect(machine.state).toBe(state)
        const edge = EDGES.find(([s, e]) => s === state && e === event)
        expect(legal.has(`${state}:${event}`)).toBe(edge !== undefined)
        if (edge !== undefined) {
          edges += 1
          expect(machine.transition({ type: event })).toBe(edge[2])
          expect(machine.state).toBe(edge[2])
        } else {
          illegal += 1
          expect(() => machine.transition({ type: event })).toThrow(IllegalRenderHostTransition)
          expect(machine.state).toBe(state)
        }
      }
    }
    expect(edges).toBe(11)
    expect(illegal).toBe(24)

    // A stub without OffscreenCanvas selects MainRender: jsdom has no
    // OffscreenCanvas, so the probe refuses the worker before any spawn.
    const canvas = document.createElement('canvas')
    const host = startRenderHost(canvas)
    expect(host.machine.state).toBe('MainRender')
    expect(host.snapshotPort).toBeNull()
    host.dispose()
    expect(host.machine.state).toBe('Disposed')

    // With OffscreenCanvas and transferControlToOffscreen the host spawns
    // the render worker once the backend resolves: the machine is
    // WorkerRender and the init carries the transferred canvas, the
    // snapshot port and the query.
    class OffscreenCanvasStub {
      width = 300
      height = 150
    }
    vi.stubGlobal('OffscreenCanvas', OffscreenCanvasStub)
    originalTransfer = HTMLCanvasElement.prototype.transferControlToOffscreen
    originalGetContext = HTMLCanvasElement.prototype.getContext
    const transferred: unknown[] = []
    HTMLCanvasElement.prototype.transferControlToOffscreen = function (this: HTMLCanvasElement): OffscreenCanvas {
      const offscreen = new OffscreenCanvasStub()
      transferred.push(offscreen)
      return offscreen as unknown as OffscreenCanvas
    }
    vi.stubGlobal('MessageChannel', class {
      readonly port1 = { close: (): void => {} }
      readonly port2 = {}
    })

    const readyStub = stubWorker()
    const workerHost = startRenderHost(document.createElement('canvas'), { make: () => readyStub.worker, query: '?renderer=webgl2' })
    await vi.waitFor(() => expect(workerHost.machine.state).toBe('WorkerRender'))
    const init = readyStub.posted.find((command) => command.type === 'init')
    expect(init).toBeDefined()
    if (init?.type !== 'init') throw new Error('the init command is missing')
    expect(init.canvas).toBe(transferred[0])
    expect(init.query).toBe('?renderer=webgl2')
    expect(workerHost.snapshotPort).not.toBeNull()

    // `ready` answers the render host's wait; the state holds.
    readyStub.listeners[0]!({ data: { type: 'ready' } })
    expect(workerHost.machine.state).toBe('WorkerRender')

    // A forwarded command reaches the render worker.
    workerHost.send({ type: 'pick', requestId: 1, x: 10, y: 20 })
    expect(readyStub.posted.filter((command) => command.type === 'pick')).toHaveLength(1)

    workerHost.dispose()
    expect(workerHost.machine.state).toBe('Disposed')
    expect(readyStub.counts.terminated).toBe(1)

    // No GPU: selectBackend returns `none` and NoGpu mounts the schematic;
    // no worker spawns.
    HTMLCanvasElement.prototype.getContext = (() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext
    const noGpuStub = stubWorker()
    const schematicHost = startRenderHost(document.createElement('canvas'), { make: () => noGpuStub.worker })
    await vi.waitFor(() => expect(schematicHost.machine.state).toBe('Schematic'))
    expect(noGpuStub.posted).toHaveLength(0)
    schematicHost.dispose()
    expect(schematicHost.machine.state).toBe('Disposed')
    HTMLCanvasElement.prototype.getContext = originalGetContext

    // A worker that never answers `ready` within 3000 ms fails to MainRender.
    vi.useFakeTimers()
    try {
      const silentStub = stubWorker()
      const timeoutHost = startRenderHost(document.createElement('canvas'), { make: () => silentStub.worker })
      // The backend resolves and the worker spawns.
      await vi.advanceTimersByTimeAsync(0)
      expect(timeoutHost.machine.state).toBe('WorkerRender')
      await vi.advanceTimersByTimeAsync(RENDER_READY_TIMEOUT_MS)
      expect(timeoutHost.machine.state).toBe('MainRender')
      expect(silentStub.counts.terminated).toBe(1)
      timeoutHost.dispose()
      expect(timeoutHost.machine.state).toBe('Disposed')
    } finally {
      vi.useRealTimers()
    }
  })
})
