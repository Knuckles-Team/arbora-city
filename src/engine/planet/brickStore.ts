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
 * `generating`, no needed parent is evicted -- belong to the store's
 * residency step, `residencyStep` of CITY-PLANET-R020.6, called by the
 * frame loop of CITY-PLANET-R020.10; the descent -- a brick generating only
 * from a content-holding parent -- belongs to the generation start, and the
 * machine stays a pure function of its two arguments.
 */

import { decode, parent } from './brickKey'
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

// spec: CITY-PLANET-R020.6
/**
 * The residency step of the sparse tree. The GPU ground store is one arena
 * of fixed size from CITY-PERF-R019.6: the ground part in MiB times 8 slots
 * per MiB, one slot holding one brick's ground content of at most 128 KiB
 * (the 18 by 18 by 18 lattice of CITY-RENDER-R019.1 as f32 plus one splat of
 * at most 16 bytes for each crossed cell). The store holds one BrickRecord
 * per resident brick and never exceeds its capacity, needed parents counting
 * against it. `residencyStep` writes the need of every drawn resident, and
 * when the free slots are at most `floor(capacity x 0.03)` bricks out of
 * view leave first, by the lowest screen need and then the key, applying the
 * machine's leave edges: `ready` with `retire`, `requested` and `generating`
 * with `expire` free the slot at once, `visible` and `stale` with `retire`
 * blend out and free it at `gone`, and a `retiring` brick waits for its
 * `gone`. A needed parent -- a resident brick with a non-absent descendant
 * -- never leaves. When out-of-view eviction cannot raise the bound the
 * whole view gets one step coarser and the step reports `coarsened`.
 * Admission runs best first: the drawn bricks in descending need and key
 * order are requested, each with its absent ancestor chain materialised up
 * to the first resident record, every materialised brick taking a slot and
 * the need of the brick it serves; when a materialisation finds no free
 * slot it evicts the lowest-need evictable brick whose need is below the
 * incoming one, and when none exists the brick waits.
 */

/** The free-slots bound of the eviction phase: 3 percent of the capacity. */
const RESIDENCY_FREE_PERCENT = 3

/** One resident brick of the arena, of [data-model.md](../../../specs/planet/data-model.md). */
export interface BrickRecord {
  /** The brick key. */
  key: string
  /** The state of the machine of CITY-PLANET-R020.7. */
  state: BrickState
  /** The edit revision the content was built from. */
  revision: number
  /** The screen need in pixels of CITY-PLANET-R020.4, written by the step. */
  need: number
  /** The arena slot the record holds. */
  slot: number
  /** The blend value of CITY-RENDER-R019.2, one byte. */
  blend: number
}

/** What a store is built over. */
export interface BrickStoreOptions {
  /** The arena capacity in brick slots. */
  capacity: number
  /** The records the store starts with: a snapshot load or a seeded state. */
  records?: readonly BrickRecord[]
}

/** The sparse brick tree of the arena. */
export interface BrickStore {
  /** The arena capacity in slots. */
  readonly capacity: number
  /** The record of one key, or undefined when the store holds none. */
  record(key: string): BrickRecord | undefined
  /** The resident keys, in placement order. */
  keys(): string[]
  /** The slots in use. */
  used(): number
  /** The slots free. */
  free(): number
  /**
   * Step one brick through the machine of CITY-PLANET-R020.7. A `request`
   * on a key the store holds none of places the record; every other event
   * applies to a held record, and a transition to `absent` frees the slot.
   * An illegal pair refuses `BRICK_STATE_ILLEGAL`; a `request` on a full
   * store returns false and places nothing.
   */
  apply(key: string, event: BrickEvent): boolean
  /** True when the brick is a needed parent: a resident brick with a non-absent descendant. */
  needed(key: string): boolean
}

/** Build one sparse brick tree (CITY-PLANET-R020.6). */
export function createBrickStore(options: BrickStoreOptions): BrickStore {
  if (!Number.isInteger(options.capacity) || options.capacity < 1) {
    throw new Error('BRICK_STORE_CAPACITY')
  }
  const records = new Map<string, BrickRecord>()
  const freeSlots: number[] = []
  for (let slot = options.capacity - 1; slot >= 0; slot--) freeSlots.push(slot)
  // The resident descendant count of every brick: a brick is a needed parent
  // while its count is above zero, and no needed parent is evicted.
  const descendants = new Map<string, number>()

  const countAncestors = (key: string, delta: number): void => {
    let cur = key
    while (decode(cur).level > 0) {
      cur = parent(cur)
      descendants.set(cur, (descendants.get(cur) ?? 0) + delta)
    }
  }

  const place = (rec: BrickRecord): void => {
    if (freeSlots.length === 0) throw new Error('BRICK_STORE_FULL')
    const slot = freeSlots.pop() as number
    records.set(rec.key, { ...rec, slot })
    countAncestors(rec.key, 1)
  }

  const remove = (key: string): void => {
    const rec = records.get(key)
    if (rec === undefined) return
    records.delete(key)
    freeSlots.push(rec.slot)
    countAncestors(key, -1)
  }

  for (const rec of options.records ?? []) {
    if (rec.state === 'absent') throw new Error('BRICK_STORE_SEED')
    place(rec)
  }

  return {
    capacity: options.capacity,
    record: (key) => records.get(key),
    keys: () => [...records.keys()],
    used: () => records.size,
    free: () => options.capacity - records.size,
    apply(key, event) {
      const rec = records.get(key)
      if (rec === undefined) {
        if (event !== 'request') {
          // Every event but request refuses from `absent`.
          brickStep('absent', event)
          return false
        }
        if (freeSlots.length === 0) return false
        records.set(key, { key, state: 'requested', revision: 0, need: 0, slot: freeSlots.pop() as number, blend: 0 })
        countAncestors(key, 1)
        return true
      }
      const next = brickStep(rec.state, event)
      if (next === 'absent') remove(key)
      else rec.state = next
      return true
    },
    needed(key) {
      return (descendants.get(key) ?? 0) > 0
    },
  }
}

/** What one residency step did. */
export interface ResidencyOutcome {
  /** The drawn bricks admitted this step, in admission order. */
  admitted: string[]
  /** The bricks that left this step, in leave order. */
  evicted: string[]
  /** True when out-of-view eviction could not raise the free slots above the bound: the frame re-selects one step coarser. */
  coarsened: boolean
}

/** The leave edge of the machine for one state; undefined when the brick waits. */
function leaveEvent(state: BrickState): BrickEvent | undefined {
  if (state === 'ready') return 'retire'
  if (state === 'requested' || state === 'generating') return 'expire'
  if (state === 'visible' || state === 'stale') return 'retire'
  // A retiring brick waits for its gone, and an absent brick holds no record.
  return undefined
}

/** Rank two keys by need ascending, then by key: the order bricks leave. */
function byNeedAsc(a: readonly [string, number], b: readonly [string, number]): number {
  if (a[1] !== b[1]) return a[1] - b[1]
  return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0
}

/**
 * One residency step of CITY-PLANET-R020.6: `need` maps every brick the
 * frame draws to its screen need in pixels.
 */
export function residencyStep(store: BrickStore, need: ReadonlyMap<string, number>): ResidencyOutcome {
  const admitted: string[] = []
  const evicted: string[] = []
  let coarsened = false

  // The step writes the need into every drawn resident.
  for (const [key, pixels] of need) {
    const rec = store.record(key)
    if (rec !== undefined) rec.need = pixels
  }

  const bound = Math.floor((store.capacity * RESIDENCY_FREE_PERCENT) / 100)

  // The eviction phase: out of view first, by the lowest screen need. A
  // needed parent and a retiring brick stay; a visible or stale brick
  // leaves to retiring and frees its slot at its gone.
  if (store.free() <= bound) {
    const candidates: Array<[string, number]> = []
    for (const key of store.keys()) {
      if (need.has(key)) continue
      const rec = store.record(key)
      if (rec !== undefined) candidates.push([key, rec.need])
    }
    candidates.sort(byNeedAsc)
    for (const [key] of candidates) {
      if (store.free() > bound) break
      if (store.needed(key)) continue
      const rec = store.record(key)
      if (rec === undefined) continue
      const event = leaveEvent(rec.state)
      if (event === undefined) continue
      store.apply(key, event)
      evicted.push(key)
    }
    if (store.free() <= bound) coarsened = true
  }

  // Admission: best first, the absent ancestor chain materialised up to the
  // first resident record. A brick whose materialisation finds no room waits.
  const drawn = [...need.entries()].sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
  for (const [key, pixels] of drawn) {
    const held = store.record(key)
    if (held !== undefined) {
      // A drawn resident carries its own need, even when this step
      // materialised it as an ancestor of a brick admitted before it.
      held.need = pixels
      continue
    }
    const chain: string[] = []
    let cur = key
    while (true) {
      if (store.record(cur) !== undefined) break
      chain.push(cur)
      if (decode(cur).level === 0) break
      cur = parent(cur)
    }
    let placed = true
    for (let i = chain.length - 1; i >= 0; i--) {
      const room = store.free() > 0 || evictForAdmission(store, pixels, evicted)
      if (!room) {
        placed = false
        break
      }
      // Every materialised brick takes the slot and the need of the brick it
      // serves; the drawn brick takes its own need at its turn below.
      store.apply(chain[i], 'request')
      const rec = store.record(chain[i])
      if (rec !== undefined) rec.need = pixels
    }
    if (placed) admitted.push(key)
  }

  return { admitted, evicted, coarsened }
}

/**
 * Make one slot for an incoming brick of the given need: the lowest-need
 * evictable brick whose need is below the incoming one leaves. Returns
 * whether a slot is free afterwards.
 */
function evictForAdmission(store: BrickStore, incoming: number, evicted: string[]): boolean {
  const candidates: Array<[string, number]> = []
  for (const key of store.keys()) {
    const rec = store.record(key)
    if (rec === undefined) continue
    if (rec.need >= incoming) continue
    if (store.needed(key)) continue
    if (rec.state === 'retiring') continue
    candidates.push([key, rec.need])
  }
  candidates.sort(byNeedAsc)
  for (const [key] of candidates) {
    const rec = store.record(key)
    if (rec === undefined) continue
    const event = leaveEvent(rec.state)
    if (event === undefined) continue
    store.apply(key, event)
    evicted.push(key)
    // A ready, requested or generating brick freed its slot at once; a
    // visible or stale brick left to retiring and frees it at its gone.
    if (store.record(key) === undefined) return true
  }
  return false
}
