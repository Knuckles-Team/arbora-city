// spec: CITY-PERF-R012.2
/**
 * @file queue.test.ts
 * @description CITY-PERF-R012.2 — the worker generation queue. 10 requests
 * start nearest first; at most 2 run at once; a camera jump cancels
 * requests beyond the radius plus 1. Finished chunks carry their buffers
 * transferred — the worker-side shape is checked too.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createGenQueue, type GenWorkerLike } from '../../../src/engine/core/genQueue'
import { generateTerrainChunk, SAMPLE_COUNT } from '../../../src/engine/core/terrain'
import { generateChunkInWorker, type ChunkResult } from '../../../src/engine/core/worldgen.worker'

// The transfer-list shape is a source check: the real worker's transfer
// call is the one line the spec binds.
const WORKER_SOURCE = readFileSync(resolve(__dirname, '..', '..', '..', 'src', 'engine', 'core', 'worldgen.worker.ts'), 'utf8')

const SEED = 42

/** A recording fake worker: drives nothing by itself; the test answers. */
function fakeWorker() {
  const messages: Array<{ message: unknown; transfer?: unknown[] }> = []
  const fake: GenWorkerLike & { messages: typeof messages; driveResult: (result: ChunkResult) => void } = {
    onmessage: null,
    postMessage(message: unknown, transfer?: Transferable[]) {
      messages.push({ message, transfer })
    },
    driveResult(result: ChunkResult) {
      fake.onmessage?.({ data: result } as MessageEvent<ChunkResult>)
    },
    messages,
  }
  return fake as GenWorkerLike & { messages: typeof messages; driveResult: (result: ChunkResult) => void }
}

describe('nearest_first_two_in_flight_and_cancel', () => {
  it('starts nearest first, keeps at most 2 in flight, cancels after a camera jump', () => {
    let camera = { x: 0, z: 0 } // metres — the corner of the island
    const loadRadius = 2500
    const worker = fakeWorker()
    const delivered: ChunkResult[] = []
    const cancelled: Array<[number, number, number]> = []
    const queue = createGenQueue({
      worker,
      seed: SEED,
      camera: () => camera,
      loadRadius,
      onChunk: (result) => delivered.push(result),
      onCancel: (requestId, cx, cz) => cancelled.push([requestId, cx, cz]),
    })

    // 10 chunks along the x axis of the first row; chunk (cx, 0) centre is at
    // ((cx + 0.5) * 256, 128) — increasing distance from the camera.
    for (let cx = 0; cx < 10; cx++) queue.request(cx, 0)

    // At most 2 run at once, and they are the two nearest.
    expect(queue.inFlight).toBe(2)
    expect(queue.queued).toBe(8)
    const firstTwo = worker.messages.slice(0, 2)
    expect(firstTwo[0].message).toMatchObject({ type: 'chunk', cx: 0, cz: 0 })
    expect(firstTwo[1].message).toMatchObject({ type: 'chunk', cx: 1, cz: 0 })

    // The deliver path: answering chunk 0 lets the next nearest chunk start.
    const firstRequestId = (worker.messages[0].message as { requestId: number }).requestId
    worker.driveResult({ type: 'chunkResult', requestId: firstRequestId, cx: 0, cz: 0, buffer: generateTerrainChunk(SEED, 0, 0) })
    expect(delivered).toHaveLength(1)
    expect(delivered[0].cx).toBe(0)
    expect(queue.inFlight).toBe(2)
    expect(queue.queued).toBe(7)
    // The chunk just accepted the slot is the next nearest: chunk 2.
    expect(worker.messages[2].message).toMatchObject({ type: 'chunk', cx: 2, cz: 0 })

    // A camera jump drops everything beyond radius + 1 (here: every live request).
    camera = { x: 10000, z: 10000 }
    expect(queue.cancelBeyondRadius()).toBe(9)
    expect(queue.inFlight).toBe(0)
    expect(queue.queued).toBe(0)
    expect(cancelled).toHaveLength(9)
    const cancelledIds = cancelled.map(([id]) => id).sort((a, b) => a - b)
    // Two requests were already answered (chunk 0) — those must not cancel.
    expect(cancelledIds).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10])

    // A cancelled result is dropped, never delivered.
    const staleId = (worker.messages[1].message as { requestId: number }).requestId
    worker.driveResult({ type: 'chunkResult', requestId: staleId, cx: 1, cz: 0, buffer: new Float32Array(0) })
    expect(delivered).toHaveLength(1)

    queue.dispose()
  })

  it('a request beyond radius + 1 is rejected at request() time and never enqueued', () => {
    const camera = { x: 0, z: 0 }
    const worker = fakeWorker()
    const queue = createGenQueue({
      worker,
      seed: SEED,
      camera: () => camera,
      loadRadius: 400,
    })
    expect(queue.request(0, 0)).toBe(true) // centre is ~181 m out — in range
    expect(queue.request(9, 0)).toBe(false) // centre is ~2432 m out — rejected
    expect(queue.inFlight).toBe(1)
    expect(queue.queued).toBe(0)
    queue.dispose()
  })

  it('running requests are signalled for cancellation and their results are ignored', () => {
    let camera = { x: 0, z: 0 }
    const worker = fakeWorker()
    const onCancelIds: number[] = []
    const queue = createGenQueue({
      worker,
      seed: SEED,
      camera: () => camera,
      loadRadius: 2500,
      onCancel: (requestId) => onCancelIds.push(requestId),
    })
    queue.request(0, 0)
    queue.request(1, 0)
    expect(worker.messages).toHaveLength(2)
    // Camera jumps out of range past both chunks.
    camera = { x: 10000, z: 10000 }
    expect(queue.cancelBeyondRadius()).toBe(2)
    // The worker is told about the running requests (it cannot retract them).
    expect(worker.messages.some((m) => {
      const message = m.message as { type: string }
      return message.type === 'cancel'
    })).toBe(true)
    expect(onCancelIds.sort()).toEqual([1, 2])
    expect(queue.inFlight).toBe(0)

    // The delayed chunk result arrives after the jump — dropped, not delivered.
    worker.driveResult({ type: 'chunkResult', requestId: 1, cx: 0, cz: 0, buffer: new Float32Array(0) })
    expect(queue.inFlight).toBe(0)
    queue.dispose()
  })

  it('finished chunks carry the transferred buffer, delivered as the terrain', () => {
    const worker = fakeWorker()
    const delivered: ChunkResult[] = []
    const queue = createGenQueue({
      worker,
      seed: SEED,
      camera: () => ({ x: 0, z: 0 }),
      loadRadius: 2500,
      onChunk: (result) => delivered.push(result),
    })
    queue.request(3, 4)
    const requestId = (worker.messages[0].message as { requestId: number }).requestId
    const expected = generateTerrainChunk(SEED, 3, 4)
    expect(expected.length).toBe(SAMPLE_COUNT)
    worker.driveResult({ type: 'chunkResult', requestId, cx: 3, cz: 4, buffer: expected })
    expect(delivered).toHaveLength(1)
    expect(delivered[0].cx).toBe(3)
    expect(delivered[0].cz).toBe(4)
    expect(delivered[0].buffer.length).toBe(SAMPLE_COUNT)
    // The same bytes as the direct call.
    expect(Buffer.from(delivered[0].buffer.buffer).equals(Buffer.from(expected.buffer))).toBe(true)
    queue.dispose()
  })

  it('the worker-side chunk path produces the transferable buffer', () => {
    const message = { type: 'chunk' as const, seed: SEED, cx: 0, cz: 0, requestId: 7 }
    const result = generateChunkInWorker(message)
    expect(result.type).toBe('chunkResult')
    expect(result.requestId).toBe(7)
    expect(result.cx).toBe(0)
    expect(result.cz).toBe(0)
    const expected = generateTerrainChunk(SEED, 0, 0)
    expect(Buffer.from(result.buffer.buffer).equals(Buffer.from(expected.buffer))).toBe(true)

    // A malformed message refuses instead of producing a phantom chunk.
    expect(() => generateChunkInWorker({ type: 'chunk', seed: SEED, cx: -1, cz: 0, requestId: 1 })).toThrow()
    expect(() => generateChunkInWorker({ type: 'other' as never, seed: 1, cx: 0, cz: 0, requestId: 1 })).toThrow()

    // The chunk result is posted with the buffer in the transfer list.
    expect(WORKER_SOURCE).toMatch(/postMessage\(result, \[result\.buffer\.buffer/)
  })
})
