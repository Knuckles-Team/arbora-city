/**
 * @file genQueue.ts
 * @description The worker generation queue (CITY-PERF-R012.2): chunk
 * requests arrive from `updateChunks` nearest-first, at most `maxInFlight`
 * are posted to the worldgen worker at once, and any request whose chunk
 * is beyond the load radius plus 1 is cancelled — queued requests dropped,
 * running requests marked and answered-ignored — when the camera jumps
 * (checked via `cancelBeyondRadius()`, which the frame loop calls once per
 * frame). Finished chunks arrive with their buffers transferred.
 *
 * Bounded design, honest:
 * - A request beyond radius + 1 (relative to the current camera) is rejected
 *   at `request()` time — it is never enqueued, and it is never posted even
 *   if the camera has since jumped past it: every start of slots prunes
 *   everything out of range first.
 * - Requests are posted nearest-first. At most `maxInFlight` messages are
 *   outstanding at once; the queue never posts faster than that.
 * - Finished results are matched by request id and delivered only when the
 *   request was still live when the answer arrived — a cancelled request's
 *   result is dropped, never forwarded.
 * - The queue never creates the worker, never terminates it and never
 *   reads the clock. Cancellation of a running request is a signal the
 *   worker cannot retract (the chunk may still be computing, and its result
 *   reaches the queue as a dropped message) — that is documented, not
 *   hidden.
 *
 * Determinism: the queue is a pure structure over the calls it receives;
 * nothing in it reads a clock, a timer or a random source.
 */
// spec: CITY-PERF-R012.2

import { CHUNK_SIZE } from './terrain'
import type { ChunkMessage, ChunkResult } from './worldgen.worker'

/** At most this many chunk requests are outstanding in the worker at once (the spec's default). */
export const DEFAULT_MAX_IN_FLIGHT = 2

/** The shape of the worker the queue talks to (the CITY-PERF-R005 worldgen worker). */
export interface GenWorkerLike {
  onmessage: ((event: MessageEvent<ChunkResult>) => void) | null
  postMessage(message: ChunkMessage | { type: 'cancel'; requestId: number }, transfer?: Transferable[]): void
}

/** What `updateChunks` asks the queue for. */
export interface GenQueueOptions {
  /** The worker (the CITY-PERF-R005 worldgen worker). The queue never creates or disposes it. */
  worker: GenWorkerLike
  /** The recipe seed the chunk is generated from. */
  seed: number
  /** The camera position at request time (metres); read fresh on every call. */
  camera: () => { x: number; z: number }
  /** The load radius the caller requests chunks inside; beyond radius + 1 are cancelled. (metres) */
  loadRadius: number
  /** At most this many requests are posted unanswered at a time (default 2). */
  maxInFlight?: number
  /** The world position of a chunk's centre; defaults to the terrain layout. */
  chunkCenter?: (cx: number, cz: number) => { x: number; z: number }
  /** Called with every completed, still-live chunk. */
  onChunk?: (result: ChunkResult) => void
  /** Called when a queued or running request is cancelled (camera jumped past it). */
  onCancel?: (requestId: number, cx: number, cz: number) => void
}

/** The chunk in flight or pending inside the queue. */
interface PendingChunk {
  cx: number
  cz: number
  /** The distance from the camera at request time, metres. */
  dist: number
  /** The request id the worker echoes back; never reused. */
  requestId: number
  /** True once the request was posted to the worker and not yet answered. */
  inFlight: boolean
}

/** The queue's handle: enqueue, re-evaluate on camera jumps, and disposal. */
export interface GenQueue {
  /** Enqueue a chunk. Returns false when the chunk is beyond radius + 1 (never enqueued). */
  request(cx: number, cz: number): boolean
  /**
   * Re-evaluate every live request against the current camera; cancel any
   * whose chunk is beyond radius + 1. Returns the number cancelled.
   */
  cancelBeyondRadius(): number
  /** The number of requests currently outstanding (in flight, unanswered). */
  readonly inFlight: number
  /** The number of requests queued, not yet posted. */
  readonly queued: number
  /** Drop the queue's listener; in-flight requests become undeliverable. */
  dispose(): void
}

/** The default chunk-centre mapping: chunk (cx, cz) centre is at the terrain layout. */
const defaultChunkCenter = (cx: number, cz: number) => ({
  x: (cx + 0.5) * CHUNK_SIZE,
  z: (cz + 0.5) * CHUNK_SIZE,
})

/** Create the queue. Everything it never creates: the worker, timers, promises. */
export function createGenQueue(options: GenQueueOptions): GenQueue {
  const { worker, seed, camera, loadRadius } = options
  const maxInFlight = options.maxInFlight ?? DEFAULT_MAX_IN_FLIGHT
  if (!Number.isInteger(maxInFlight) || maxInFlight < 1) {
    throw new TypeError(`createGenQueue: maxInFlight must be a positive integer, got ${maxInFlight}`)
  }
  if (!Number.isFinite(loadRadius) || loadRadius <= 0) {
    throw new TypeError(`createGenQueue: loadRadius must be a positive number, got ${loadRadius}`)
  }
  const chunkCenter = options.chunkCenter ?? defaultChunkCenter
  let queued: PendingChunk[] = []
  const inFlight = new Map<number, PendingChunk>()
  let nextRequestId = 1
  let disposed = false

  const distance = (cx: number, cz: number): number => {
    const { x, z } = camera()
    const centre = chunkCenter(cx, cz)
    const dx = centre.x - x
    const dz = centre.z - z
    return Math.sqrt(dx * dx + dz * dz)
  }

  /**
   * Drop every live request whose chunk is beyond radius + 1. Queued requests
   * are dropped; running requests are signalled (the worker cannot retract)
   * so their results are ignored. Returns the number cancelled.
   */
  const pruneBeyondRadius = (): number => {
    let cancelled = 0
    const kept: PendingChunk[] = []
    for (const pending of queued) {
      if (distance(pending.cx, pending.cz) > loadRadius + 1) {
        cancelled += 1
        options.onCancel?.(pending.requestId, pending.cx, pending.cz)
      } else {
        kept.push(pending)
      }
    }
    queued = kept
    for (const [requestId, pending] of [...inFlight]) {
      if (distance(pending.cx, pending.cz) > loadRadius + 1) {
        inFlight.delete(requestId)
        worker.postMessage({ type: 'cancel', requestId })
        options.onCancel?.(requestId, pending.cx, pending.cz)
        cancelled += 1
      }
    }
    return cancelled
  }

  /** The nearest-first start of fresh slots. */
  const startSlots = (): void => {
    if (disposed) return
    pruneBeyondRadius()
    queued.sort((a, b) => a.dist - b.dist)
    while (inFlight.size < maxInFlight && queued.length > 0) {
      const next = queued.shift()!
      next.inFlight = true
      inFlight.set(next.requestId, next)
      worker.postMessage({ type: 'chunk', seed, cx: next.cx, cz: next.cz, requestId: next.requestId })
    }
  }

  const onWorkerMessage = (event: MessageEvent<ChunkResult>): void => {
    const result = event?.data
    if (!result || result.type !== 'chunkResult') return
    const pending = inFlight.get(result.requestId)
    if (!pending) return
    inFlight.delete(result.requestId)
    options.onChunk?.(result)
    startSlots()
  }

  worker.onmessage = onWorkerMessage

  return {
    request(cx: number, cz: number): boolean {
      if (!Number.isInteger(cx) || !Number.isInteger(cz)) {
        throw new TypeError(`request: chunk indices must be integers, got (${cx}, ${cz})`)
      }
      if (disposed) return false
      const dist = distance(cx, cz)
      if (dist > loadRadius + 1) return false
      const duplicate =
        queued.some((p) => p.cx === cx && p.cz === cz) ||
        [...inFlight.values()].some((p) => p.cx === cx && p.cz === cz)
      if (duplicate) return true
      const pending: PendingChunk = { cx, cz, dist, requestId: nextRequestId++, inFlight: false }
      queued.push(pending)
      startSlots()
      return true
    },

    cancelBeyondRadius(): number {
      if (disposed) return 0
      const cancelled = pruneBeyondRadius()
      startSlots()
      return cancelled
    },

    get inFlight() {
      return inFlight.size
    },
    get queued() {
      return queued.length
    },

    dispose(): void {
      disposed = true
      queued = []
      inFlight.clear()
      if (worker.onmessage === onWorkerMessage) worker.onmessage = null
    },
  }
}
