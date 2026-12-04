/**
 * @file pool.ts
 * @description The fixed-size short-lived-object pool of CITY-ARCH-R017.
 *
 * Short-lived things — projectiles, particles, decals, audio voices, path
 * requests — come from pools, never from a fresh object per use.
 * `createPool(size, make, reset)` builds a pool holding exactly `size`
 * items; `acquire()` returns one, `release(item)` marks it dead again.
 *
 * Contract, honestly:
 * - The pool owns one item per slot for its life. When a slot is free
 *   (released or freshly never acquired), `acquire()` activates it: it
 *   calls `reset(item)` on the item — the caller re-initialises it — and
 *   returns it.
 * - An empty pool reuses its oldest live item. When every slot is live,
 *   `acquire()` returns the item whose slot was acquired earliest and adds
 *   1 to `poolRecycled`. The item is NOT reset and is returned even though
 *   the previous holder may still have it: the pool is sized to the
 *   worst-case transient count, so an oversized ask is a dropped-item
 *   signal (poolRecycled counts them), not a crash. Callers that cannot
 *   tolerate a reused item must size the pool above their peak.
 * - `release(item)` is idempotent and unknown-item-tolerant: releasing an
 *   item the pool does not track is a no-op, so a stray release cannot
 *   corrupt another slot.
 * - `poolRecycled` is a counter of reuse-fallback acquires, reset by
 *   nothing — the caller reads it and decides.
 *
 * The pool holds no clock and reads no state: it is a pure structure over
 * the items it is given, so it behaves identically on every engine.
 */
// spec: CITY-ARCH-R017

/** One slot of the pool. */
interface Slot<T> {
  /** The item owned by the slot; never null. */
  item: T
  /** False once `release` marks the slot free; `acquire` reactivates it. */
  live: boolean
  /** The sequence number at which the slot was last acquired; 0 = never. */
  acquiredSeq: number
}

/** The handle the caller uses: acquire, release, and the recycling counter. */
export interface ObjectPool<T> {
  /**
   * Take one item. A free slot is reactivated (reset, then returned).
   * A fully-live pool reuses its oldest live item and counts 1 in
   * `poolRecycled`.
   */
  acquire(): T
  /** Mark an item dead. Unknown or already-dead items are no-ops. */
  release(item: T): void
  /** Number of reuse-fallback acquires since the pool was created. Read-only. */
  readonly poolRecycled: number
}

/**
 * Create a fixed-size pool of `size` items.
 *
 * @param size - The slot count; every item is created once at build time.
 * @param make - How to create one item (called once per slot, lazily at
 *   build time — never per acquire).
 * @param reset - How to re-initialise a released item so it is usable on the
 *   next `acquire`. Called with the same item object, per acquire.
 */
export function createPool<T>(size: number, make: () => T, reset: (item: T) => void): ObjectPool<T> {
  if (!Number.isInteger(size) || size < 1) {
    throw new TypeError(`createPool: size must be a positive integer, got ${size}`)
  }
  const slots: Slot<T>[] = []
  for (let i = 0; i < size; i++) {
    slots.push({ item: make(), live: false, acquiredSeq: 0 })
  }
  let seq = 0
  let poolRecycled = 0

  const findSlot = (item: T): Slot<T> | undefined => {
    for (const slot of slots) if (slot.item === item) return slot
    return undefined
  }

  return {
    acquire(): T {
      // Prefer a free slot: re-initialise it and return it.
      for (const slot of slots) {
        if (!slot.live) {
          slot.live = true
          slot.acquiredSeq = ++seq
          reset(slot.item)
          return slot.item
        }
      }
      // Empty pool: reuse the oldest live item and count it.
      let oldest: Slot<T> | undefined
      for (const slot of slots) {
        if (!oldest || slot.acquiredSeq < oldest.acquiredSeq) oldest = slot
      }
      poolRecycled += 1
      return oldest!.item
    },
    release(item: T): void {
      const slot = findSlot(item)
      if (!slot || !slot.live) return
      slot.live = false
      slot.acquiredSeq = 0
    },
    get poolRecycled() {
      return poolRecycled
    },
  }
}
