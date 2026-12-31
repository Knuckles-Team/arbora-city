// spec: CITY-PLANET-R020.7
/**
 * @file brickStore.ts
 * @description CITY-PLANET-R020.7: each brick follows one explicit machine.
 * A brick is `absent`, `requested`, `generating`, `ready`, `visible`,
 * `stale` or `retiring`. A request that expires goes back to `absent`. An
 * edit moves a visible brick to `stale`, which keeps drawing until the new
 * content is ready. A retiring brick finishes its blend before its slot is
 * free (`gone` frees the slot). This module is the machine itself: one
 * named state per brick, one transition function, and every pair outside
 * the edge table refuses with `BRICK_STATE_ILLEGAL`. The edge table is in
 * [data-model.md](../../../specs/planet/data-model.md). The couplings
 * around the machine -- a parent never retires while one of its children is
 * `generating`, no needed parent is evicted, a brick requests only from a
 * content-holding parent -- belong to the store's residency step,
 * `residencyStep` of CITY-PLANET-R020.6, called by the frame loop of
 * CITY-PLANET-R020.10; the machine stays a pure function of its two
 * arguments.
 */

import type { StreamRequest, StreamingQueue } from '../arch/streaming'

/** The seven named states of a brick. */
export type BrickState = 'absent' | 'requested' | 'generating' | 'ready' | 'visible' | 'stale' | 'retiring'

/** The eight events that move a brick between its states. */
export type BrickEvent = 'request' | 'start' | 'expire' | 'finish' | 'show' | 'edit' | 'retire' | 'gone'

/**
 * The edge table of data-model.md: the 18 legal edges of the 7 by 8 matrix.
 * Every other pair refuses.
 */
const EDGES: Readonly<Record<BrickState, Partial<Record<BrickEvent, BrickState>>>> = Object.freeze({
  absent: Object.freeze({ request: 'requested' }),
  requested: Object.freeze({ start: 'generating', expire: 'absent', edit: 'requested' }),
  generating: Object.freeze({ finish: 'ready', expire: 'absent', edit: 'requested' }),
  ready: Object.freeze({ show: 'visible', edit: 'stale', retire: 'absent' }),
  visible: Object.freeze({ edit: 'stale', retire: 'retiring' }),
  stale: Object.freeze({ finish: 'visible', retire: 'retiring', edit: 'stale' }),
  retiring: Object.freeze({ edit: 'stale', show: 'visible', gone: 'absent' }),
})

/**
 * One step of one brick's lifecycle: the state the event moves the brick to.
 * A pair outside the edge table refuses with `BRICK_STATE_ILLEGAL` and the
 * brick keeps its state.
 */
export function brickStep(state: BrickState, event: BrickEvent): BrickState {
  const next = EDGES[state][event]
  if (next === undefined) throw new Error(`BRICK_STATE_ILLEGAL: '${state}' with '${event}'`)
  return next
}

// spec: CITY-PLANET-R020.8
/** The cost of one brick request from the generation share (ms). */
export const BRICK_PLAN_MS = 0.008

/**
 * Plan one frame of brick generation (CITY-PLANET-R020.8). Each frame gets a
 * generation share from CITY-PERF-R019.1; one brick request costs
 * {@link BRICK_PLAN_MS} of it, so the share covers `shareMs / BRICK_PLAN_MS`
 * bricks. The queue of CITY-ARCH-R005 holds its 64 highest needs, so a frame
 * starts the fewer of the share-covered count and the queued count, best
 * first by need, and removes each started request from the queue. The rest
 * wait and the parent keeps drawing. The machine of CITY-PLANET-R020.7 and
 * the couplings around it stay untouched: this is the planner the frame loop
 * of CITY-PLANET-R020.10 calls once per frame.
 */
export function planBricks(queue: StreamingQueue, shareMs: number): StreamRequest[] {
  const allowance = Math.floor(shareMs / BRICK_PLAN_MS)
  if (allowance <= 0) return []
  const pending = queue.pending()
  const count = Math.min(allowance, pending.length)
  const started = pending.slice(0, count)
  for (const req of started) queue.drop(req.id)
  return started
}
