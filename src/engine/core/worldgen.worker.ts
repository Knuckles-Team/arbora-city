// spec: CITY-PERF-R005

/**
 * World-generation worker (CITY-PERF-R005): the one place the world is
 * generated. It runs `generateWorld` and posts the manifest back to the main
 * thread. The main thread never calls `generateWorld` — the client talks to
 * this worker over the message port.
 *
 * The current manifest is plain JSON — no typed arrays — so the result is
 * structured-cloned. When chunk buffers land (CITY-PERF-R012) they arrive as
 * ArrayBuffers and go through the transfer list; the message shape does not
 * change for that.
 */
import { generateWorld, type WorldManifest } from './worldgen'

/** The message the main thread posts. */
export interface GenerateMessage {
  type: 'generate'
  seed: number
}

/** The message the worker posts back. */
export interface GenerateResult {
  type: 'result'
  seed: number
  manifest: WorldManifest
}

/** Run one generation request. The real worker calls exactly this. */
export function generateInWorker(message: GenerateMessage): GenerateResult {
  if (message?.type !== 'generate' || typeof message.seed !== 'number' || !Number.isFinite(message.seed)) {
    throw new Error('WORLDGEN_UNKNOWN_MESSAGE')
  }
  return { type: 'result', seed: message.seed, manifest: generateWorld(message.seed) }
}

// Real worker wiring: only when running inside a DedicatedWorkerGlobalScope.
// A browser window has `window` on `self`, so the window-kind of global never
// enters this branch — the module is safe to import in the main thread.
if (typeof self !== 'undefined' && typeof (self as { window?: unknown }).window === 'undefined') {
  self.onmessage = (event: MessageEvent<GenerateMessage>) => {
    if (event.data?.type === 'generate') {
      const result = generateInWorker(event.data)
      // The current manifest is plain JSON, so the structured clone is the
      // whole story. When chunk buffers arrive (CITY-PERF-R012) they transfer
      // as ArrayBuffers through the transfer list — the message stays the same.
      self.postMessage(result)
    }
  }
}
