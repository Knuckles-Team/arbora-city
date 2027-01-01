// spec: CITY-ARCH-R017
/**
 * @file hotpath.test.ts
 * @description CITY-ARCH-R017: a pool of 32 recycles its oldest live item on
 * the 33rd acquire and counts 1 in `poolRecycled`.
 */
import { describe, expect, it } from 'vitest'
import { createPool } from '../../../src/engine/arch/pool'

describe('CITY-ARCH-R017 — hot paths allocate from fixed pools', () => {
  it('an empty pool reuses its oldest live item and counts one in poolRecycled', () => {
    const resetCounts = new Map<object, number>()
    const pool = createPool(32, () => ({ id: 0 }), (item) => {
      resetCounts.set(item, (resetCounts.get(item) ?? 0) + 1)
    })
    const items = Array.from({ length: 32 }, () => pool.acquire())
    // The 32 slots are now live; the 33rd acquire has to reuse one.
    const thirdThirtySecond = pool.acquire()
    expect(pool.poolRecycled).toBe(1)
    // The reused item is the oldest live one — the first item this pool
    // ever acquired (slot order, seq 1) — not just some item.
    expect(thirdThirtySecond).toBe(items[0])
    expect(items.slice(1)).not.toContain(thirdThirtySecond)

    // Releasing the reused item is accepted; the recycled slot is free again.
    pool.release(thirdThirtySecond)
    const afterRelease = pool.acquire()
    expect(afterRelease).toBe(items[0])
    // The re-acquire re-initialises the item via `reset` — again.
    expect(resetCounts.get(items[0])).toBe(2)

    // A pool whose size exactly bounds the live count never recycles.
    const eden = createPool(4, () => ({}), () => undefined)
    const live = [eden.acquire(), eden.acquire(), eden.acquire(), eden.acquire()]
    expect(eden.poolRecycled).toBe(0)
    eden.release(live[1])
    expect(eden.acquire()).toBe(live[1])
    expect(eden.poolRecycled).toBe(0)
  })

  it('pool is a fixed-size structure: every slot is created once', () => {
    let created = 0
    const pool = createPool(3, () => {
      created++
      return { id: created }
    }, () => undefined)
    expect(created).toBe(3)
    const first = pool.acquire()
    const second = pool.acquire()
    const third = pool.acquire()
    expect(first.id).not.toBe(second.id)
    expect(second.id).not.toBe(third.id)
    // The re-cycle is idempotent for unknown releases.
    pool.release({ id: 999 } as { id: number })
    pool.release(first)
    const fourth = pool.acquire()
    expect(fourth).toBe(first)
    expect(created).toBe(3)
  })
})
