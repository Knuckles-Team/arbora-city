/**
 * @file simClient.ts
 * @description The main-thread side of the simulation worker (CITY-RUNTIME-R001.1):
 * `startSim` creates the module worker and posts the init command; the caller
 * keeps the client and forwards the commands through `send`. The main thread
 * never calls `step` — every command rides the port.
 *
 * The worker is created with `new Worker(new URL('./sim.worker.ts',
 * import.meta.url), { type: 'module' })` — the module-worker pattern of
 * CITY-PERF-R005. All I/O is injected (the worker factory) so tests and
 * headless callers can drive it without a real worker.
 */
// spec: CITY-RUNTIME-R001.1
import type { SimCommand } from './messages'

/** The minimal worker shape this client needs — any compatible worker fits. */
export interface SimWorkerLike {
  onmessage: ((event: MessageEvent<unknown>) => void) | null
  onerror: ((event: unknown) => void) | null
  postMessage(message: SimCommand): void
  terminate(): void
}

export interface StartSimOptions {
  /** The seed the world boots from. */
  seed: number
  /** The in-game time of day the run starts at, in seconds since midnight. */
  timeOfDayS?: number
  /** The speed the run starts at (1 = 1×). */
  speed?: number
  /** The layout document applied over the derived placement. */
  layout?: import('../core/layoutEdit').LayoutOverride | null
  /** The fleet the run boots from. */
  fleet?: import('../core/ecosystem').FleetServer[]
  /** Override the real worker (tests, headless). Defaults to the module worker. */
  createWorker?: () => SimWorkerLike
}

export interface SimClient {
  /** Send one command to the worker. */
  send(command: SimCommand): void
  /** Terminate the worker. */
  dispose(): void
}

const defaultFactory = (): SimWorkerLike =>
  new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' }) as SimWorkerLike

/**
 * Start the simulation worker. The caller never touches the world in the main
 * thread — the whole command chain rides the port.
 */
export function startSim(options: StartSimOptions): SimClient {
  const worker = (options.createWorker ?? defaultFactory)()
  worker.postMessage({
    type: 'init',
    seed: options.seed,
    timeOfDayS: options.timeOfDayS,
    speed: options.speed,
    layout: options.layout,
    fleet: options.fleet,
  })
  return {
    send: (command) => worker.postMessage(command),
    dispose: () => worker.terminate(),
  }
}
