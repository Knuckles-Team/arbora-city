// part of the open row CITY-RUNTIME-R001.3
/**
 * @file transport.ts
 * @description Snapshots cross by transfer, or by shared memory when the page
 * is isolated. `selectTransport()` returns `shared` when
 * `globalThis.crossOriginIsolated === true` and
 * `typeof SharedArrayBuffer === 'function'`, else `transfer`. In `transfer`
 * the worker owns a pool of 3 buffers, posts each filled buffer with the
 * buffer in the transfer list, and the render hands it back once the snapshot
 * is two snapshots old; with no free buffer the worker skips the post and
 * counts it. In `shared` one `SharedArrayBuffer` holds the `Int32Array`
 * control word pair `[latestSlot, readingSlot]` in its first 8 bytes and
 * then 3 slots of `SnapshotLayout.bytes`: the worker writes a slot that is
 * neither `latestSlot` nor `readingSlot`, then publishes it with
 * `Atomics.store` on `latestSlot`; the render sets `readingSlot` with
 * `Atomics.store` before it reads. Both modes give `readSnapshot` the same
 * views. A host must send `Cross-Origin-Opener-Policy: same-origin` and
 * `Cross-Origin-Embedder-Policy: require-corp` to get `shared`; without them
 * the page uses `transfer`. Caller chain: `startSim` -> `selectTransport` ->
 * `init` message -> the worker publish step.
 */
import { readSnapshot, SnapshotLayout, type SnapshotView } from './snapshot'

/** The two snapshot transports. */
export type SnapshotTransportKind = 'shared' | 'transfer'

/** The snapshot pool of `transfer` and the slot count of `shared`: 3. */
export const SNAPSHOT_POOL = 3

/** The bytes the control word pair holds at the head of the shared buffer: 2 ints. */
export const CONTROL_BYTES = 2 * Int32Array.BYTES_PER_ELEMENT

/** The control word indices of the shared transport: `[latestSlot, readingSlot]`. */
export const CONTROL = { latestSlot: 0, readingSlot: 1 } as const

/**
 * Select the snapshot transport of this page: `shared` when the page is
 * cross-origin isolated and shared memory exists, else `transfer`.
 */
export function selectTransport(): SnapshotTransportKind {
  return globalThis.crossOriginIsolated === true && typeof SharedArrayBuffer === 'function' ? 'shared' : 'transfer'
}

/** The shared-memory snapshot transport over one `SharedArrayBuffer`. */
export interface SharedSnapshotTransport {
  kind: 'shared'
  /** The one `SharedArrayBuffer` that holds the control pair and the 3 slots. */
  readonly buffer: SharedArrayBuffer
  /** The control word pair `[latestSlot, readingSlot]` at the head of `buffer`. */
  readonly control: Int32Array
  /**
   * A slot the worker may write: neither `latestSlot` nor `readingSlot`.
   * The two words pin at most 2 of the 3 slots, so one is always free.
   */
  pickSlot(): number
  /** The `readSnapshot` view of a slot; both modes give the same view. */
  slotView(slot: number): SnapshotView
  /** Publish a written slot: `Atomics.store` on `latestSlot`. */
  publish(slot: number): void
  /** The latest published slot, or -1 before the first. */
  latest(): number
  /** Mark the slot the render reads: `Atomics.store` on `readingSlot` before reading. */
  markReading(slot: number): void
  /** The slot the render last marked, or -1 before the first. */
  reading(): number
}

/**
 * Create the shared-memory snapshot transport: one `SharedArrayBuffer` with
 * the control word pair in its first 8 bytes and 3 slots of
 * `SnapshotLayout.bytes` behind it; both control words start at -1.
 */
export function createSharedSnapshotTransport(): SharedSnapshotTransport {
  const slotBytes = SnapshotLayout.bytes
  const buffer = new SharedArrayBuffer(CONTROL_BYTES + SNAPSHOT_POOL * slotBytes)
  const control = new Int32Array(buffer, 0, 2)
  Atomics.store(control, CONTROL.latestSlot, -1)
  Atomics.store(control, CONTROL.readingSlot, -1)
  return {
    kind: 'shared',
    buffer,
    control,
    pickSlot() {
      const latest = Atomics.load(control, CONTROL.latestSlot)
      const reading = Atomics.load(control, CONTROL.readingSlot)
      for (let slot = 0; slot < SNAPSHOT_POOL; slot++) {
        if (slot !== latest && slot !== reading) return slot
      }
      return -1
    },
    slotView(slot) {
      return readSnapshot(buffer, CONTROL_BYTES + slot * slotBytes)
    },
    publish(slot) {
      Atomics.store(control, CONTROL.latestSlot, slot)
    },
    latest() {
      return Atomics.load(control, CONTROL.latestSlot)
    },
    markReading(slot) {
      Atomics.store(control, CONTROL.readingSlot, slot)
    },
    reading() {
      return Atomics.load(control, CONTROL.readingSlot)
    },
  }
}
