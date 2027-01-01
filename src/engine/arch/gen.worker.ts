/**
 * @file gen.worker.ts
 * @description One generation pool worker (CITY-ARCH-R012, CITY-ARCH-R020.6).
 * It loads `recast` once, on `init`, and every tile task waits for that one
 * load; terrain tasks use the terrain kernel of CITY-ARCH-R018, instantiated
 * once. Results go back as typed arrays in the transfer list.
 */
import { callKernel, KernelUnavailableError, loadKernel, loadUpstream, type UpstreamInstance } from './wasm'

/** A task for the pool. */
export type GenTask =
  | { type: 'tile'; id: number; input: Float32Array }
  | { type: 'terrain'; id: number; fn: string; input: Float32Array; outLength: number }

/** What a worker sends back. */
export type GenMessage =
  | { type: 'ready'; recast: 'ready' | 'NAV_UNAVAILABLE' }
  | { type: 'done'; id: number; output: Float32Array }
  | { type: 'failed'; id: number; code: string }

export type GenPost = (message: GenMessage, transfer?: Transferable[]) => void

export interface GenDeps {
  /** Build one 256 m tile with the started `recast`; the Recast adapter supplies it. */
  buildTile?: (recast: UpstreamInstance, input: Float32Array) => Float32Array
}

// part of the open row CITY-ARCH-R020.6
/** The pool worker's logic, free of `self`, so a test drives the code the worker runs. */
export const createGenHost = (post: GenPost, deps: GenDeps = {}) => {
  let recast: Promise<UpstreamInstance> | undefined
  return {
    /** Load `recast` once; later calls return the same load. */
    async init(): Promise<void> {
      recast ??= loadUpstream('recast')
      try {
        await recast
        post({ type: 'ready', recast: 'ready' })
      } catch (error) {
        if (!(error instanceof KernelUnavailableError)) throw error
        post({ type: 'ready', recast: 'NAV_UNAVAILABLE' })
      }
    },
    async run(task: GenTask): Promise<void> {
      try {
        let output: Float32Array
        if (task.type === 'tile') {
          if (!recast) throw new KernelUnavailableError({ id: 'recast', reason: 'fetch' })
          const instance = await recast
          if (!deps.buildTile) throw new Error('NAV_UNAVAILABLE')
          output = deps.buildTile(instance, task.input)
        } else {
          output = callKernel(await loadKernel('terrain-v1'), task.fn, task.input, task.outLength)
        }
        post({ type: 'done', id: task.id, output }, [output.buffer])
      } catch (error) {
        post({ type: 'failed', id: task.id, code: error instanceof KernelUnavailableError ? 'NAV_UNAVAILABLE' : String((error as Error).message) })
      }
    },
  }
}

const scope = globalThis as unknown as {
  WorkerGlobalScope?: unknown
  postMessage?: (message: unknown, transfer?: Transferable[]) => void
  onmessage?: ((event: { data: { type: 'init' } | GenTask }) => void) | null
}
if (typeof scope.WorkerGlobalScope !== 'undefined' && scope.postMessage) {
  const host = createGenHost((message, transfer) => scope.postMessage?.(message, transfer ?? []))
  scope.onmessage = (event) => {
    if (event.data.type === 'init') void host.init()
    else void host.run(event.data)
  }
}
