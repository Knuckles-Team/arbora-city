/**
 * @file simClient.ts
 * @description `startSim`: the main thread's handle on the simulation worker
 * (CITY-RUNTIME-R001.1). The main thread never calls `step`; it sends
 * `SimCommand` messages and reads `SimMessage` answers.
 */
import { pageSearch } from '../core/sandbox'
import type { EngineRefusal, SimCommand, SimMessage } from './messages'

/** The part of a `Worker` the client uses; tests supply a stub. */
export interface SimWorkerLike {
  postMessage(message: SimCommand, transfer?: Transferable[]): void
  addEventListener(type: 'message', listener: (event: { data: SimMessage }) => void): void
  terminate(): void
}

/** The handle on one running simulation. */
export interface SimClient {
  /** Resolves when the worker has loaded both engines; carries the refusals of any it could not. */
  readonly ready: Promise<EngineRefusal[]>
  send(command: SimCommand): void
  /** Listen to every message the worker posts; returns the unsubscribe function. */
  onMessage(listener: (message: SimMessage) => void): () => void
  /** Hand a snapshot buffer back so the worker can reuse it. */
  returnBuffer(buffer: ArrayBuffer): void
  dispose(): void
}

export type SimInit = Extract<SimCommand, { type: 'init' }>

// spec: CITY-RUNTIME-R001.1
/** Start the worker, send `init` and return the client. `make` lets a test stand in for the `Worker`. */
export const startSim = (init: Omit<SimInit, 'type'>, make?: () => SimWorkerLike): SimClient => {
  const worker: SimWorkerLike = make
    ? make()
    : (new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module', name: pageSearch() }) as unknown as SimWorkerLike)
  const listeners = new Set<(message: SimMessage) => void>()
  let resolveReady: (refusals: EngineRefusal[]) => void = () => {}
  const ready = new Promise<EngineRefusal[]>((resolve) => {
    resolveReady = resolve
  })
  worker.addEventListener('message', (event) => {
    if (event.data.type === 'ready') resolveReady(event.data.refusals)
    for (const listener of listeners) listener(event.data)
  })
  worker.postMessage({ type: 'init', ...init })
  return {
    ready,
    send: (command) => worker.postMessage(command, command.type === 'returnBuffer' ? [command.buffer] : []),
    onMessage(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    returnBuffer(buffer) {
      worker.postMessage({ type: 'returnBuffer', buffer }, [buffer])
    },
    dispose() {
      worker.postMessage({ type: 'dispose' })
      worker.terminate()
      listeners.clear()
    },
  }
}

/** What a replay needs of a bug report bundle. */
export type ReplayRequest = Omit<Extract<SimCommand, { type: 'replay' }>, 'type'>

// spec: CITY-RUNTIME-R002.7
/**
 * Replay a recorded run inside a simulation worker and report the digest at each requested tick, so the replay page
 * runs the same code the live worker runs and the main thread steps nothing. `make` lets a test stand in for the `Worker`.
 */
export const replayInWorker = (request: ReplayRequest, onDigest: (tick: number, digest: string | null) => boolean | void, make?: () => SimWorkerLike): Promise<void> => {
  const worker: SimWorkerLike = make
    ? make()
    : (new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module', name: pageSearch() }) as unknown as SimWorkerLike)
  return new Promise<void>((resolve) => {
    worker.addEventListener('message', (event) => {
      if (event.data.type === 'replayDigest') {
        // The listener returns true to stop at the first divergent digest.
        if (onDigest(event.data.tick, event.data.digest) === true) {
          worker.terminate()
          resolve()
        }
      } else if (event.data.type === 'replayDone') {
        worker.terminate()
        resolve()
      }
    })
    worker.postMessage({ type: 'replay', ...request })
  })
}
