/**
 * @file snapshot.ts
 * @description The one snapshot layout that carries every moving entity
 * (CITY-RUNTIME-R001.2): a structure of arrays in one buffer, so the
 * simulation can hand it to the renderer by transfer or share it. An entity
 * keeps one slot for its life; a freed slot holds id 0.
 */
// spec: CITY-RUNTIME-R001.2

/** The slots of one snapshot (re-exported so existing imports keep working). */
import { MAX_ENTITIES } from './constants'
export { MAX_ENTITIES }
/** Entity flag bit 0: the entity jumped; do not interpolate. */
export const ENTITY_TELEPORT = 1
/** Entity flag bit 1: the entity is not drawn. */
export const ENTITY_HIDDEN = 2

/** The header of one snapshot: 8 ints. */
export const HEADER_INTS = 8

/** Byte offsets of each array in the buffer of `32 + 35 * MAX_ENTITIES` bytes. */
export const SnapshotLayout = {
  bytes: 32 + 35 * MAX_ENTITIES,
  header: 0,
  pos: 32,
  rot: 32 + 12 * MAX_ENTITIES,
  ids: 32 + 28 * MAX_ENTITIES,
  kind: 32 + 32 * MAX_ENTITIES,
  state: 32 + 33 * MAX_ENTITIES,
  flags: 32 + 34 * MAX_ENTITIES,
} as const

/** Header indices. */
export const HEADER = {
  seq: 0,
  tick: 1,
  entityCount: 2,
  flags: 3,
  simTimeMsLow: 4,
  simTimeMsHigh: 5,
} as const

/** Typed views over one snapshot buffer, with no copy. */
export interface SnapshotView {
  buffer: ArrayBufferLike
  header: Int32Array
  pos: Float32Array
  rot: Float32Array
  ids: Uint32Array
  kind: Uint8Array
  state: Uint8Array
  flags: Uint8Array
}

/** One moving entity as the simulation hands it to the writer. */
export interface SnapshotEntity {
  /** A non-zero stable id. */
  id: number
  x: number
  y: number
  z: number
  qx: number
  qy: number
  qz: number
  qw: number
  kind: number
  state: number
  flags: number
}

/** The part of the simulation state the writer reads. */
export interface SnapshotSource {
  tick: number
  simTimeMs: number
  focus: { x: number; y: number; z: number }
  entities: readonly SnapshotEntity[]
  /** Entities left out because the state held more than `MAX_ENTITIES`; the writer adds to it. */
  entitiesCulled: number
}

/** A new zeroed snapshot buffer. */
export function createSnapshotBuffer(): ArrayBuffer {
  return new ArrayBuffer(SnapshotLayout.bytes)
}

/** Typed views over `buffer` from `offset`; nothing is copied. */
export function readSnapshot(buffer: ArrayBufferLike, offset = 0): SnapshotView {
  if (buffer.byteLength - offset < SnapshotLayout.bytes) {
    throw new RangeError(`snapshot region at ${offset} needs ${SnapshotLayout.bytes} bytes, buffer holds ${buffer.byteLength}`)
  }
  return {
    buffer,
    header: new Int32Array(buffer, offset + SnapshotLayout.header, HEADER_INTS),
    pos: new Float32Array(buffer, offset + SnapshotLayout.pos, 3 * MAX_ENTITIES),
    rot: new Float32Array(buffer, offset + SnapshotLayout.rot, 4 * MAX_ENTITIES),
    ids: new Uint32Array(buffer, offset + SnapshotLayout.ids, MAX_ENTITIES),
    kind: new Uint8Array(buffer, offset + SnapshotLayout.kind, MAX_ENTITIES),
    state: new Uint8Array(buffer, offset + SnapshotLayout.state, MAX_ENTITIES),
    flags: new Uint8Array(buffer, offset + SnapshotLayout.flags, MAX_ENTITIES),
  }
}

/** The slot table of one buffer: kept between writes so an entity keeps its slot. */
interface SlotIndex {
  slotOf: Map<number, number>
  mark: Uint32Array
  free: Int32Array
  freeTop: number
  highWater: number
  generation: number
}

const slotIndexes = new WeakMap<ArrayBufferLike, SlotIndex>()

function slotIndex(buffer: ArrayBufferLike): SlotIndex {
  let index = slotIndexes.get(buffer)
  if (!index) {
    index = {
      slotOf: new Map(),
      mark: new Uint32Array(MAX_ENTITIES),
      free: new Int32Array(MAX_ENTITIES),
      freeTop: 0,
      highWater: 0,
      generation: 0,
    }
    slotIndexes.set(buffer, index)
  }
  return index
}

// Scratch for the cull path; it grows only when a larger state arrives.
let distances = new Float64Array(0)
let order = new Int32Array(0)
let keep = new Uint8Array(0)
const byDistance = (a: number, b: number): number => distances[a] - distances[b]

/** Mark the `MAX_ENTITIES` entities nearest the focus; returns how many were left out. */
function cull(state: SnapshotSource): number {
  const n = state.entities.length
  if (distances.length < n) {
    distances = new Float64Array(n)
    order = new Int32Array(n)
    keep = new Uint8Array(n)
  }
  const { x, y, z } = state.focus
  for (let i = 0; i < n; i++) {
    const e = state.entities[i]
    const dx = e.x - x
    const dy = e.y - y
    const dz = e.z - z
    distances[i] = dx * dx + dy * dy + dz * dz
    order[i] = i
    keep[i] = 0
  }
  order.subarray(0, n).sort(byDistance)
  for (let i = 0; i < MAX_ENTITIES; i++) keep[order[i]] = 1
  return n - MAX_ENTITIES
}

/** Fill `view` from `state`; an entity keeps its slot, a vanished entity frees it. */
export function writeSnapshot(state: SnapshotSource, view: SnapshotView): void {
  const index = slotIndex(view.buffer)
  const generation = ++index.generation
  const n = state.entities.length
  const culling = n > MAX_ENTITIES
  if (culling) state.entitiesCulled += cull(state)
  let count = 0
  for (let i = 0; i < n; i++) {
    if (culling && keep[i] === 0) continue
    const e = state.entities[i]
    let slot = index.slotOf.get(e.id)
    if (slot === undefined) {
      slot = index.freeTop > 0 ? index.free[--index.freeTop] : index.highWater++
      index.slotOf.set(e.id, slot)
    }
    index.mark[slot] = generation
    view.ids[slot] = e.id
    view.pos[slot * 3] = e.x
    view.pos[slot * 3 + 1] = e.y
    view.pos[slot * 3 + 2] = e.z
    view.rot[slot * 4] = e.qx
    view.rot[slot * 4 + 1] = e.qy
    view.rot[slot * 4 + 2] = e.qz
    view.rot[slot * 4 + 3] = e.qw
    view.kind[slot] = e.kind
    view.state[slot] = e.state
    view.flags[slot] = e.flags
    count++
  }
  for (let slot = 0; slot < index.highWater; slot++) {
    if (view.ids[slot] === 0 || index.mark[slot] === generation) continue
    index.slotOf.delete(view.ids[slot])
    view.ids[slot] = 0
    index.free[index.freeTop++] = slot
  }
  const h = view.header
  h[HEADER.seq] = h[HEADER.seq] + 1
  h[HEADER.tick] = state.tick
  h[HEADER.entityCount] = count
  h[HEADER.flags] = 0
  h[HEADER.simTimeMsLow] = state.simTimeMs % 0x1_0000_0000 | 0
  h[HEADER.simTimeMsHigh] = Math.floor(state.simTimeMs / 0x1_0000_0000)
}
