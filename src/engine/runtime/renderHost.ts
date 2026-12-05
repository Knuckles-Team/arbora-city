// spec: CITY-RUNTIME-R001.5
/**
 * @file renderHost.ts
 * @description CITY-RUNTIME-R001.5: the render runs in a worker on an
 * offscreen canvas where it can. `RenderHostMachine` holds the states
 * `Probing`, `WorkerRender`, `MainRender`, `Schematic` and `Disposed` and
 * the events `WorkerOk`, `WorkerUnsupported`, `WorkerFailed`, `NoGpu`,
 * `ContextLost`, `ContextRestored` and `Dispose`; one `transition` applies
 * the table and any other pair raises `IllegalRenderHostTransition`.
 * `startRenderHost` probes the page: without `OffscreenCanvas` or without
 * `HTMLCanvasElement.prototype.transferControlToOffscreen` the worker path
 * is unsupported and `render3d.ts` draws on the main thread. With them the
 * backend is chosen once at startup (CITY-RENDER-R001.1): `none` sends
 * `NoGpu` and the schematic renders. With a backend the canvas is
 * transferred to `render.worker.ts`, which creates the renderer of
 * CITY-RENDER-R001.1; the machine selects `WorkerRender` when the worker
 * starts and a `ready` reply ends the wait — no `ready` reply within
 * 3000 ms sends `WorkerFailed`. The DOM HUD and panels stay on the main
 * thread. The main thread forwards pointer, wheel and key input to the
 * render worker as `RenderCommand` messages, and a pick is a `pick`
 * request answered by `pickResult { entityId | null }`. With `WorkerRender`,
 * the sim worker posts snapshots to the render worker through one
 * `MessageChannel` (`snapshotPort` is the host side; the runtime connects
 * the sim worker to it). Caller chain: `createCityRuntime` ->
 * `startRenderHost` -> `render.worker.ts` or `render3d.ts` on the main
 * thread or `render2d.ts`.
 */
import type { EventBatch } from '../../source/citySource'
import { selectBackend } from '../render/backend'

/** The five states of the render host. */
export const RENDER_HOST_STATES = ['Probing', 'WorkerRender', 'MainRender', 'Schematic', 'Disposed'] as const
export type RenderHostState = (typeof RENDER_HOST_STATES)[number]

/** The seven events of the render host. */
export const RENDER_HOST_EVENTS = ['WorkerOk', 'WorkerUnsupported', 'WorkerFailed', 'NoGpu', 'ContextLost', 'ContextRestored', 'Dispose'] as const
export type RenderHostEventType = (typeof RENDER_HOST_EVENTS)[number]

/** The events of the render host; none carries a payload. */
export type RenderHostEvent = { type: RenderHostEventType }

/** A state and event pair the table does not hold. */
export class IllegalRenderHostTransition extends Error {
  readonly state: RenderHostState
  readonly event: RenderHostEventType

  constructor(state: RenderHostState, event: RenderHostEventType) {
    super(`IllegalRenderHostTransition: ${event} in ${state}`)
    this.name = 'IllegalRenderHostTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<RenderHostState, Partial<Record<RenderHostEventType, RenderHostState>>>>> = {
  Probing: { WorkerOk: 'WorkerRender', WorkerUnsupported: 'MainRender', NoGpu: 'Schematic', Dispose: 'Disposed' },
  WorkerRender: { WorkerFailed: 'MainRender', ContextLost: 'Schematic', Dispose: 'Disposed' },
  MainRender: { ContextLost: 'Schematic', Dispose: 'Disposed' },
  Schematic: { ContextRestored: 'MainRender', Dispose: 'Disposed' },
  Disposed: {},
}

/** The one render host machine; it starts in `Probing`. */
export class RenderHostMachine {
  private currentState: RenderHostState = 'Probing'

  get state(): RenderHostState {
    return this.currentState
  }

  /** The one function that applies the transition table. */
  transition(event: RenderHostEvent): RenderHostState {
    const next = EDGES[this.currentState]?.[event.type]
    if (next === undefined) throw new IllegalRenderHostTransition(this.currentState, event.type)
    this.currentState = next
    return next
  }
}

/** One render input sample the main thread forwards: a pointer position, a wheel tick or a key. */
export interface RenderInputSample {
  pointer?: { x: number; y: number; buttons?: number }
  wheel?: { deltaY: number }
  key?: { code: string; down: boolean }
}

/** One command the main thread sends to the render worker; the HUD and panels never leave the main thread. */
export type RenderCommand =
  | { type: 'init'; canvas: OffscreenCanvas; snapshotPort: MessagePort; query: string }
  | { type: 'input'; samples: RenderInputSample[] }
  | { type: 'pick'; requestId: number; x: number; y: number }
  | { type: 'events'; batch: EventBatch }
  | { type: 'dispose' }

/** One message the render worker posts. */
export type RenderMessage =
  | { type: 'ready' }
  | { type: 'noGpu' }
  | { type: 'pickResult'; requestId: number; entityId: string | null }

/** The part of a `Worker` the render host uses; tests supply a stub. */
export interface RenderWorkerLike {
  postMessage(message: RenderCommand, transfer?: Transferable[]): void
  addEventListener(type: 'message', listener: (event: { data: RenderMessage }) => void): void
  terminate(): void
}

/** How long the render host waits for the worker's `ready` reply. */
export const RENDER_READY_TIMEOUT_MS = 3000

/** What `startRenderHost` accepts beyond the canvas. */
export interface RenderHostOptions {
  /** A test double for the `Worker`. */
  make?: () => RenderWorkerLike
  /** The location query that can force the backend (CITY-RENDER-R001.1). */
  query?: string
}

/** The handle on one render host. */
export interface RenderHost {
  /** The machine; the HUD badge shows its state name. */
  readonly machine: RenderHostMachine
  /** The `MessageChannel` port the sim snapshots flow through, when the channel exists. */
  readonly snapshotPort: MessagePort | null
  /** Forward one command to the render worker; anything but `WorkerRender` drops it. */
  send(command: RenderCommand): void
  /** Listen to every message the worker posts; returns the unsubscribe function. */
  onMessage(listener: (message: RenderMessage) => void): () => void
  /** Dispose: the machine is `Disposed`, the worker is terminated and the channel closed. */
  dispose(): void
}

/**
 * Start the render host (CITY-RUNTIME-R001.5). The probe runs first: the
 * worker path needs `OffscreenCanvas` and `transferControlToOffscreen`;
 * without them the machine is `MainRender` and no worker spawns. With them
 * the canvas is transferred, the init command carries the snapshot port and
 * the query, and the host waits up to `RENDER_READY_TIMEOUT_MS` for `ready`.
 */
export function startRenderHost(canvas: HTMLCanvasElement, options: RenderHostOptions = {}): RenderHost {
  const machine = new RenderHostMachine()
  const listeners = new Set<(message: RenderMessage) => void>()
  let worker: RenderWorkerLike | null = null
  let channel: MessageChannel | null = null
  let readyTimer: ReturnType<typeof setTimeout> | undefined

  const clearReadyTimer = (): void => {
    if (readyTimer !== undefined) {
      clearTimeout(readyTimer)
      readyTimer = undefined
    }
  }

  const teardownWorker = (): void => {
    clearReadyTimer()
    if (worker !== null) {
      worker.terminate()
      worker = null
    }
    // The channel closes through its port: the host side shuts, the worker
    // side goes with the terminated worker.
    channel?.port1.close()
    channel = null
  }

  // spec: CITY-RUNTIME-R001.5 -- the probe: the worker path needs an
  // offscreen canvas the page can hand over.
  const workerSupported = typeof OffscreenCanvas === 'function' && typeof HTMLCanvasElement.prototype.transferControlToOffscreen === 'function'

  if (!workerSupported) {
    // The main thread renders: render3d.ts on the main thread or the
    // schematic of render2d.ts; the HUD and panels stay here either way.
    machine.transition({ type: 'WorkerUnsupported' })
  } else {
    // The backend is chosen once at startup (CITY-RENDER-R001.1): `none`
    // sends NoGpu and the schematic renders; a forced backend the browser
    // lacks refuses with the same NoGpu.
    void selectBackend(canvas, options.query ?? '').then(
      (backend) => {
        if (machine.state !== 'Probing') return
        if (backend === 'none') {
          machine.transition({ type: 'NoGpu' })
          return
        }
        spawnWorker(canvas)
      },
      () => {
        if (machine.state !== 'Probing') return
        machine.transition({ type: 'NoGpu' })
      },
    )
  }

  /** Transfer the canvas, start the render worker and wait for its `ready`. */
  const spawnWorker = (target: HTMLCanvasElement): void => {
    const offscreen = target.transferControlToOffscreen()
    channel = new MessageChannel()
    worker = options.make ? options.make() : (new Worker(new URL('./render.worker.ts', import.meta.url), { type: 'module' }) as unknown as RenderWorkerLike)
    worker.addEventListener('message', (event) => {
      const message = event.data
      // The renderer answers `ready`; the wait ends and the host renders.
      if (message.type === 'ready') clearReadyTimer()
      for (const listener of listeners) listener(message)
    })
    worker.postMessage({ type: 'init', canvas: offscreen, snapshotPort: channel.port2, query: options.query ?? '' }, [channel.port2, offscreen])
    // The worker runs: the machine is WorkerRender from here on.
    machine.transition({ type: 'WorkerOk' })
    // No `ready` reply within 3000 ms: the worker failed and the main
    // thread takes over with render3d.ts.
    readyTimer = setTimeout(() => {
      if (machine.state !== 'WorkerRender') return
      machine.transition({ type: 'WorkerFailed' })
      teardownWorker()
    }, RENDER_READY_TIMEOUT_MS)
  }

  return {
    machine,
    get snapshotPort(): MessagePort | null {
      return channel?.port1 ?? null
    },
    send(command: RenderCommand): void {
      if (machine.state !== 'WorkerRender' || worker === null) return
      worker.postMessage(command)
    },
    onMessage(listener: (message: RenderMessage) => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    dispose(): void {
      if (machine.state === 'Disposed') return
      teardownWorker()
      machine.transition({ type: 'Dispose' })
      listeners.clear()
    },
  }
}
