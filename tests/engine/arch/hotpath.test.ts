// spec: CITY-ARCH-R017
/**
 * @file hotpath.test.ts
 * @description CITY-ARCH-R017 — hot paths allocate nothing per tick or per
 * frame.
 *
 * Two halves live here, against the real code (the step half lives in
 * `tests/perf/hotpathStep.test.ts`: 1300 simulation ticks take over the unit
 * suite's default test timeout, so it runs in the `perf` project):
 * 1. frame: 1200 frame calls on a headless scene (the 2D renderer, a real
 *    frame call per frame) — at most 1 MiB of forced-GC heap.
 * 2. pool: a pool of 32 recycles its oldest live item on the 33rd acquire
 *    and counts 1 in `poolRecycled`.
 *
 * The forced-GC heap is `process.memoryUsage().heapUsed`, measured after a
 * garbage-collection pass — an explicit `gc()` call when V8 exposes it
 * (forced with `--expose-gc`), otherwise an allocation/release sweep that
 * pushes the collector to a full mark-sweep. Either way the number is the
 * same measurement: live heap after collection. The 1 MiB budget is the
 * spec's — not a setting to relax.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createPool } from '../../../src/engine/arch/pool'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../../src/engine/core/ecosystem'
import { init2D } from '../../../src/engine/core/render2d'
import { initSim, resetSim, world } from '../../../src/engine/core/sim'

// The vitest fixture world seed: the seed the shipped world was generated
// under, named here so every boot reads the same world.
const SEED = 20261120

const FRAME_CALLS = 1200
const FRAME_DELTA_S = 0.016
const MAX_GROWTH_BYTES = 1024 * 1024

function forceGC(): void {
  const gc = (globalThis as { gc?: () => void }).gc
  if (typeof gc === 'function') {
    gc()
    return
  }
  // V8 only exposes gc(1) with --expose-gc; sweep by allocation otherwise.
  const junk: Float64Array[] = []
  for (let i = 0; i < 32; i++) junk.push(new Float64Array(512 * 1024))
  junk.length = 0
}

function heapUsed(): number {
  return process.memoryUsage().heapUsed
}

/** One shared call for every canvas method, so the stub itself allocates nothing per draw. */
const drawNothing = (): undefined => undefined

function recordingStub2D(): () => void {
  const original = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function getContext(
    this: HTMLCanvasElement,
    contextId: string,
    ...args: unknown[]
  ): RenderingContext | null {
    if (contextId === '2d') {
      const target: Record<string, unknown> = { canvas: this }
      return new Proxy(target, {
        get(t, prop) {
          return prop in t ? t[prop as string] : drawNothing
        },
      }) as unknown as RenderingContext
    }
    if (typeof original === 'function') {
      return (original as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...args)
    }
    return null
  } as typeof HTMLCanvasElement.prototype.getContext
  return () => {
    HTMLCanvasElement.prototype.getContext = original
  }
}

describe('CITY-ARCH-R017 — hot paths allocate nothing per tick or per frame', () => {
  let renderer: ReturnType<typeof init2D>
  let container: HTMLElement
  let restoreStub: () => void

  // Building the city and compiling the first frames is not the measurement,
  // so it does not use the time of the test.
  beforeAll(() => {
    initSim(fleetToConnectors(FLEET_SNAPSHOT), SEED)
    restoreStub = recordingStub2D()
    container = document.createElement('div')
    Object.defineProperty(container, 'clientWidth', { value: 640 })
    Object.defineProperty(container, 'clientHeight', { value: 480 })
    document.body.appendChild(container)
    renderer = init2D(container, world, { onSelect: () => undefined, seed: SEED })
    for (let i = 0; i < 30; i++) renderer.render(FRAME_DELTA_S)
  })

  afterAll(() => {
    renderer.dispose()
    container.remove()
    restoreStub()
    resetSim()
  })

  it('frame_allocates_nothing', () => {
    // The frame half: 1200 frame calls on a headless scene.
    forceGC()
    const frameBefore = heapUsed()
    for (let i = 0; i < FRAME_CALLS; i++) renderer.render(FRAME_DELTA_S)
    forceGC()
    expect(heapUsed() - frameBefore).toBeLessThanOrEqual(MAX_GROWTH_BYTES)
  })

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
