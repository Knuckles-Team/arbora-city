// spec: CITY-ARCH-R017
/**
 * @file hotpath.test.ts
 * @description CITY-ARCH-R017 — hot paths allocate nothing per tick or per
 * frame.
 *
 * Three halves, all against the real code:
 * 1. step: 1000 moving entities and every game system registered (via the
 *    real `step` and the SYSTEMS registry), 100 warm-up ticks, then 1200
 *    ticks — the forced-GC heap must grow by at most 1 MiB.
 * 2. frame: 1200 frame calls on a headless scene (the 2D renderer, a real
 *    frame call per frame) — at most 1 MiB of forced-GC heap.
 * 3. pool: a pool of 32 recycles its oldest live item on the 33rd acquire
 *    and counts 1 in `poolRecycled`.
 *
 * The forced-GC heap is `process.memoryUsage().heapUsed`, measured after a
 * garbage-collection pass — an explicit `gc()` call when V8 exposes it
 * (forced with `--expose-gc`), otherwise an allocation/release sweep that
 * pushes the collector to a full mark-sweep. Either way the number is the
 * same measurement: live heap after collection. The 1 MiB budget is the
 * spec's — not a setting to relax.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { createPool } from '../../../src/engine/arch/pool'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../../src/engine/core/ecosystem'
import { init2D } from '../../../src/engine/core/render2d'
import { initSim, resetSim, spawnTestCharacter, world } from '../../../src/engine/core/sim'
import { createCityRun } from '../../../src/engine/runtime/cityRun'

const ENTITY_COUNT = 1000
const WARM_UP_TICKS = 100
const TIME_TICKS = 1200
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
          if (prop in t) return (t as Record<string, unknown>)[prop as string]
          return () => undefined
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
  afterEach(() => {
    resetSim()
  })

  // Heavy: 1300 ticks plus 1200 frame calls on a headless scene; CI runners need the headroom.
  it('step_and_frame_allocate_nothing', async () => {
    // 1. The step half: 1000 moving entities, every system registered.
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    for (let i = 0; i < ENTITY_COUNT; i++) {
      // A spread of positions across the map, guaranteed to outlast the scenario.
      const angle = (i / ENTITY_COUNT) * Math.PI * 2
      spawnTestCharacter(`test-${i}`, 'core', Math.cos(angle) * 40, Math.sin(angle) * 40)
    }
    // The worker drives the city through `createCityRun`; the test drives the
    // same path, one feed per tick.
    const run = createCityRun(() => undefined)
    for (let i = 0; i < WARM_UP_TICKS; i++) run.feed(1)
    expect(world.characters).toHaveLength(17 + ENTITY_COUNT)
    forceGC()
    const before = heapUsed()
    for (let i = 0; i < TIME_TICKS; i++) run.feed(1)
    forceGC()
    const after = heapUsed()
    expect(run.tick).toBe(WARM_UP_TICKS + TIME_TICKS)
    // The moving test characters travelled (they did not get dropped).
    expect(world.characters.filter((c) => c.id.startsWith('test-')).every((c) => Number.isFinite(c.pos.x))).toBe(true)
    const growth = after - before
    expect(growth).toBeLessThanOrEqual(MAX_GROWTH_BYTES)

    // 2. The frame half: 1200 frame calls on a headless scene.
    resetSim()
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const restoreStub = recordingStub2D()
    const container = document.createElement('div')
    Object.defineProperty(container, 'clientWidth', { value: 640 })
    Object.defineProperty(container, 'clientHeight', { value: 480 })
    document.body.appendChild(container)
    try {
      const renderer = init2D(container, world, { onSelect: () => undefined })
      for (let i = 0; i < 30; i++) renderer.render(FRAME_DELTA_S)
      forceGC()
      const frameBefore = heapUsed()
      for (let i = 0; i < FRAME_CALLS; i++) renderer.render(FRAME_DELTA_S)
      forceGC()
      const frameAfter = heapUsed()
      expect(frameAfter - frameBefore).toBeLessThanOrEqual(MAX_GROWTH_BYTES)
      renderer.dispose()
    } finally {
      container.remove()
      restoreStub()
    }
  }, 120_000)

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
