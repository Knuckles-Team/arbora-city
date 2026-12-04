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
import { generateTerrainChunk } from './terrain'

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

/** The message the queue posts for one chunk. */
export interface ChunkMessage {
  type: 'chunk'
  seed: number
  cx: number
  cz: number
  requestId: number
}

/** The chunk the worker posts back: the buffer is transferred, never cloned. */
export interface ChunkResult {
  type: 'chunkResult'
  requestId: number
  cx: number
  cz: number
  buffer: Float32Array
}

/** The cancel message the queue posts; the worker ignores it — the result is already dropped. */
export interface ChunkCancelMessage {
  type: 'cancel'
  requestId: number
}

/** Run one chunk request. The real worker calls exactly this. */
export function generateChunkInWorker(message: ChunkMessage): ChunkResult {
  if (message?.type !== 'chunk') throw new Error('WORLDGEN_UNKNOWN_MESSAGE')
  if (typeof message.seed !== 'number' || !Number.isFinite(message.seed)) throw new Error('WORLDGEN_UNKNOWN_MESSAGE')
  if (!Number.isInteger(message.cx) || !Number.isInteger(message.cz) || !Number.isInteger(message.requestId)) {
    throw new Error('WORLDGEN_UNKNOWN_MESSAGE')
  }
  return {
    type: 'chunkResult',
    requestId: message.requestId,
    cx: message.cx,
    cz: message.cz,
    buffer: generateTerrainChunk(message.seed, message.cx, message.cz),
  }
}

// Real worker wiring: only when running inside a DedicatedWorkerGlobalScope.
// A browser window has `window` on `self`, so the window-kind of global never
// enters this branch — the module is safe to import in the main thread.
// The scope is typed locally so the transfer list is expressible under the
// DOM lib's window-shaped `self` overloads.
if (typeof self !== 'undefined' && typeof (self as { window?: unknown }).window === 'undefined') {
  type WorkerSelf = {
    onmessage: ((event: MessageEvent<GenerateMessage | ChunkMessage | ChunkCancelMessage>) => void) | null
    postMessage: (message: unknown, transfer?: Transferable[]) => void
  }
  const workerSelf = self as unknown as WorkerSelf
  workerSelf.onmessage = (event) => {
    if (event.data?.type === 'generate') {
      const result = generateInWorker(event.data)
      // The current manifest is plain JSON, so the structured clone is the
      // whole story. The chunk buffers (CITY-PERF-R012.2) transfer through
      // the transfer list.
      workerSelf.postMessage(result)
    } else if (event.data?.type === 'chunk') {
      const result = generateChunkInWorker(event.data)
      workerSelf.postMessage(result, [result.buffer.buffer as ArrayBuffer])
    }
    // The cancel message is ignored: the queue has already dropped the
    // request and will ignore the result too.
  }
}
