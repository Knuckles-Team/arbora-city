// spec: CITY-PERF-R005

/**
 * World-generation client (CITY-PERF-R005): the main thread never calls
 * `generateWorld`. `startWorldgen` creates the worker and posts the seed; the
 * manifest arrives as an event on the port. The worker is the only place the
 * world is generated.
 *
 * The worker is created with `new Worker(new URL('./worldgen.worker.ts',
 * import.meta.url), { type: 'module' })` — the module-worker pattern the
 * runtime already uses. All I/O is injected (the worker factory) so tests and
 * headless callers can drive it without a real worker.
 */
import type { WorldManifest } from './worldgen'
import type { GenerateMessage, GenerateResult } from './worldgen.worker'

/** The minimal worker shape this client needs — any compatible worker fits. */
export interface WorldgenWorkerLike {
  onmessage: ((event: MessageEvent<GenerateResult>) => void) | null
  onerror: ((event: unknown) => void) | null
  postMessage(message: GenerateMessage): void
  terminate(): void
}

export interface StartWorldgenOptions {
  /** The seed to generate. */
  seed: number
  /** Override the real worker (tests, headless). Defaults to the module worker. */
  createWorker?: () => WorldgenWorkerLike
  /** Called with the manifest after it resolves. */
  onResult?: (manifest: WorldManifest) => void
  /** Called when the worker reports a failure. */
  onError?: (error: string) => void
}

export interface WorldgenClient {
  /** Resolves with the manifest; rejects on a worker failure. */
  readonly promise: Promise<WorldManifest>
  /** Terminate the worker. The promise settles to the settled state. */
  dispose(): void
}

const defaultFactory = () =>
  new Worker(new URL('./worldgen.worker.ts', import.meta.url), { type: 'module' }) as WorldgenWorkerLike

/**
 * Start generation on the worker. The caller never touches the world in the
 * main thread — the whole manifest arrives through the port.
 */
export function startWorldgen(options: StartWorldgenOptions): WorldgenClient {
  const worker = (options.createWorker ?? defaultFactory)()
  let settled = false

  const promise = new Promise<WorldManifest>((resolve, reject) => {
    worker.onmessage = (event) => {
      const data = event.data
      if (settled || !data || data.type !== 'result') return
      settled = true
      options.onResult?.(data.manifest)
      resolve(data.manifest)
    }
    worker.onerror = (event) => {
      if (settled) return
      settled = true
      const message = `worldgen worker failed: ${String(event)}`
      options.onError?.(message)
      reject(new Error(message))
    }
  })

  worker.postMessage({ type: 'generate', seed: options.seed })

  return {
    promise,
    dispose: () => {
      if (settled) return
      settled = true
      worker.terminate()
    },
  }
}
