// spec: CITY-ARCH-R005
/**
 * @file streaming.ts
 * @description Streaming work is prioritised, bounded and discardable. A
 * camera request orders work: nearby collision first, then coarse
 * destination context, then nearby visible assets. Generation workers return
 * typed arrays with request id, recipe version, tile address and level of
 * detail; work whose demand or version has expired is discarded. The queue
 * holds at most 64 requests, 2 tasks run at once and the main thread uploads
 * at most 4 MiB per frame. Cube-sphere tiles refine by screen-space error
 * with hysteresis ({@link refineLevel}); stitched edges are the generator's
 * job when it builds the tile. Terrain, collision and road constraints query
 * one height field ({@link terrainHeight} and {@link collisionHeight} both
 * read the terrain's `heightAt`), and a coarser valid mesh stays visible
 * until its replacement is ready: {@link complete} only accepts a result
 * once the replacement has arrived. Caller chain: the frame loop ->
 * {@link updateStreaming} -> the generation queue of CITY-PERF-R012.2.
 *
 * Determinism: the queue is a pure structure over the calls it receives;
 * nothing in it reads a clock, a timer or a random source. Request ids are
 * the caller's and are never reused by the queue.
 */

import { heightAt } from '../core/terrain'

/** The queue holds at most this many requests. */
export const STREAM_QUEUE_LIMIT = 64
/** This many tasks run at once. */
export const STREAM_TASKS = 2
/** The main thread uploads at most this many bytes per frame. */
export const UPLOAD_BUDGET_BYTES = 4 * 1024 * 1024

/** The work classes, in run order: nearby collision, coarse context, assets. */
export type StreamPriority = 'collision' | 'context' | 'asset'

const CLASS_RANK: Readonly<Record<StreamPriority, number>> = Object.freeze({ collision: 0, context: 1, asset: 2 })

/** One queued piece of streaming work. */
export interface StreamRequest {
  /** The caller's request id; never reused. */
  id: number
  priority: StreamPriority
  /** The tile's world position (metres); demand is checked against it. */
  position: { x: number; z: number }
  /** The recipe version the work was requested from; stale work is discarded. */
  recipeVersion: number
}

/** What a generation worker returns: a typed array with its identity. */
export interface StreamResult {
  requestId: number
  recipeVersion: number
  /** The cube-sphere tile address: face and tile coordinates. */
  address: readonly [number, number, number]
  /** The level of detail of the tile. */
  lod: number
  /** The generated tile; the main thread uploads it within the frame budget. */
  data: Float32Array
}

/** What the queue is built over. */
export interface StreamingOptions {
  /** The camera position (metres), read fresh on every call. */
  camera: () => { x: number; z: number }
  /** The current recipe version; results of an older version are dropped. */
  recipeVersion: () => number
  /** Work beyond this distance from the camera is expired (metres). */
  demandRadius: number
}

/** The queue's handle. */
export interface StreamingQueue {
  /**
   * Enqueue a request. The queue holds at most {@link STREAM_QUEUE_LIMIT}
   * requests: when it is full the request is accepted only when it ranks
   * better than the worst queued request, which is then evicted. Returns
   * whether the request was kept.
   */
  request(req: StreamRequest): boolean
  /** Drop one queued or running request by id. Returns whether it was there. */
  drop(id: number): boolean
  /**
   * Re-evaluate demand against the camera: queued and running work beyond
   * the demand radius, and work of a stale recipe version, is discarded.
   * Returns how many requests were dropped.
   */
  reevaluate(): number
  /**
   * Take up to `count` queued tasks, best first, and mark them running. At
   * most {@link STREAM_TASKS} tasks run at once, so this never starts a task
   * beyond the running allowance.
   */
  takeTasks(count: number): StreamRequest[]
  /**
   * Answer a running task. The result is accepted only when its request is
   * running, its recipe version is current, and the frame's upload budget is
   * not exceeded; a stale-version result is dropped, an over-budget result
   * keeps running for the next frame. Returns whether it was accepted.
   */
  complete(result: StreamResult): boolean
  /** End the frame: the upload budget resets for the next frame. */
  endFrame(): void
  /** The queued requests, best first. */
  pending(): readonly StreamRequest[]
  /** The running requests. */
  inFlight(): readonly StreamRequest[]
  /** Queued plus running requests. */
  size(): number
}

/** Rank a request: class first, then distance from the camera, then id. */
function rank(req: StreamRequest, camera: { x: number; z: number }): [number, number, number] {
  const dx = req.position.x - camera.x
  const dz = req.position.z - camera.z
  return [CLASS_RANK[req.priority], dx * dx + dz * dz, req.id]
}

function worseThan(a: readonly [number, number, number], b: readonly [number, number, number]): boolean {
  if (a[0] !== b[0]) return a[0] > b[0]
  if (a[1] !== b[1]) return a[1] > b[1]
  return a[2] > b[2]
}

function bestFirst(a: StreamRequest, b: StreamRequest, camera: { x: number; z: number }): number {
  const ra = rank(a, camera)
  const rb = rank(b, camera)
  if (ra[0] !== rb[0]) return ra[0] - rb[0]
  if (ra[1] !== rb[1]) return ra[1] - rb[1]
  return ra[2] - rb[2]
}

/** Build one streaming queue (CITY-ARCH-R005). */
export function createStreamingQueue(options: StreamingOptions): StreamingQueue {
  let queued: StreamRequest[] = []
  let running: StreamRequest[] = []
  let uploadedBytes = 0

  const size = (): number => queued.length + running.length

  const discard = (predicate: (req: StreamRequest) => boolean): number => {
    const beforeQueued = queued.length
    const beforeRunning = running.length
    queued = queued.filter((req) => !predicate(req))
    running = running.filter((req) => !predicate(req))
    return beforeQueued + beforeRunning - queued.length - running.length
  }

  return {
    request(req) {
      if (size() >= STREAM_QUEUE_LIMIT) {
        const camera = options.camera()
        let worst = -1
        for (let i = 0; i < queued.length; i++) {
          if (worst === -1 || worseThan(rank(queued[i], camera), rank(queued[worst], camera))) worst = i
        }
        if (worst === -1 || worseThan(rank(req, camera), rank(queued[worst], camera))) return false
        queued.splice(worst, 1)
      }
      queued.push(req)
      return true
    },
    drop(id) {
      const before = size()
      queued = queued.filter((req) => req.id !== id)
      running = running.filter((req) => req.id !== id)
      return size() < before
    },
    reevaluate() {
      const camera = options.camera()
      const radiusSq = options.demandRadius * options.demandRadius
      const version = options.recipeVersion()
      return discard((req) => {
        const dx = req.position.x - camera.x
        const dz = req.position.z - camera.z
        return dx * dx + dz * dz > radiusSq || req.recipeVersion !== version
      })
    },
    takeTasks(count) {
      const room = Math.max(0, STREAM_TASKS - running.length)
      const take = Math.min(count, room)
      if (take <= 0) return []
      const ordered = [...queued].sort((a, b) => bestFirst(a, b, options.camera()))
      const tasks = ordered.slice(0, take)
      const taken = new Set(tasks.map((req) => req.id))
      queued = queued.filter((req) => !taken.has(req.id))
      running.push(...tasks)
      return tasks
    },
    complete(result) {
      const index = running.findIndex((req) => req.id === result.requestId)
      if (index === -1) return false
      if (result.recipeVersion !== options.recipeVersion()) {
        // A stale-version result is dropped: the request is answered-ignored.
        running.splice(index, 1)
        return false
      }
      if (uploadedBytes + result.data.byteLength > UPLOAD_BUDGET_BYTES) return false
      running.splice(index, 1)
      uploadedBytes += result.data.byteLength
      return true
    },
    endFrame() {
      uploadedBytes = 0
    },
    pending() {
      return [...queued].sort((a, b) => bestFirst(a, b, options.camera()))
    },
    inFlight() {
      return [...running]
    },
    size,
  }
}

/**
 * One frame of streaming (CITY-ARCH-R005): the frame loop re-evaluates
 * demand, takes the next tasks — at most {@link STREAM_TASKS} — and ends the
 * frame so the upload budget resets. Returns the tasks the frame posts to
 * the generation workers.
 */
export function updateStreaming(queue: StreamingQueue): StreamRequest[] {
  queue.reevaluate()
  const tasks = queue.takeTasks(STREAM_TASKS)
  queue.endFrame()
  return tasks
}

/**
 * The level a cube-sphere tile refines to by screen-space error, with
 * hysteresis: a tile refines one level finer while its error is above
 * `threshold * (1 + band)`, coarsens one level back below
 * `threshold * (1 - band)`, and keeps its level inside the band, so a tile
 * at the edge of two levels does not flicker.
 */
export function refineLevel(current: number, error: number, threshold: number, band: number): number {
  if (error > threshold * (1 + band)) return current + 1
  if (error < threshold * (1 - band)) return Math.max(0, current - 1)
  return current
}

/** The terrain height of one world point (metres). */
export function terrainHeight(seed: number, x: number, z: number): number {
  return heightAt(seed, x, z)
}

/** The collision height of one world point (metres): the one height field. */
export function collisionHeight(seed: number, x: number, z: number): number {
  return heightAt(seed, x, z)
}