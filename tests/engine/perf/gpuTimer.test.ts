/**
 * @file gpuTimer.test.ts
 * @description CITY-PERF-R010.3: the GPU frame time comes from timestamp queries when the adapter has
 * the feature, from the WebGL2 timer-query extension when present, and from CPU frame time marked
 * `estimated` with neither. p50 and p99 ride a 120-frame ring read at most once a second, and no
 * frame awaits a query result.
 */
// spec: CITY-PERF-R010.3
import { describe, expect, it } from 'vitest'
import { createGpuTimer, detectGpuTimerSurface, type TimerQueryGlLike, type TimestampDeviceLike } from '../../../src/engine/core/gpuTimer'

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

/** A stub adapter device with the timestamp-query feature; its query resolves to the given nanoseconds. */
function stubDevice(nanoseconds: number): TimestampDeviceLike & { writes: Array<[unknown, number]> } {
  const writes: Array<[unknown, number]> = []
  const querySet = { label: 'stub' }
  return {
    writes,
    features: { has: (name: string) => name === 'timestamp-query' },
    createQuerySet: () => querySet,
    queue: {
      writeTimestamp: (qs, index) => {
        writes.push([qs, index])
      },
      resolveQuerySetAsync: async () => new Uint32Array([0, nanoseconds]),
    },
  }
}

/** A stub drawing context whose timer-query extension is present only when asked for. */
function stubGl(withExtension: boolean): TimerQueryGlLike {
  return {
    getExtension: (name) => (withExtension && name === 'EXT_disjoint_timer_query_webgl2' ? { TIME_ELAPSED_EXT: 36369 } : null),
    createQuery: () => ({ stub: 'query' }),
    beginQuery: () => undefined,
    endQuery: () => undefined,
    getQueryResult: () => 4_000_000,
  }
}

describe('the GPU frame timer', () => {
  // spec: CITY-PERF-R010.3
  it('queries_then_extension_then_estimate', async () => {
    // The adapter has the timestamp-query feature: the query surface reports pass times.
    let t = 0
    const device = stubDevice(2_000_000)
    const surface = detectGpuTimerSurface({ backend: { device } })
    expect(surface?.source).toBe('query')
    const query = createGpuTimer({ surface, now: () => t })
    surface?.begin?.()
    surface?.end?.()
    expect(device.writes.map(([, index]) => index)).toEqual([0, 1])
    await tick()
    t = 1000
    const reading = query.resolve()
    expect(reading.source).toBe('query')
    expect(reading.p50).toBeCloseTo(2, 6)
    expect(reading.p99).toBeCloseTo(2, 6)

    // Without the feature but with the extension the extension path runs; without either, null.
    expect(detectGpuTimerSurface({ ctx: stubGl(true) })?.source).toBe('extension')
    expect(detectGpuTimerSurface({ ctx: stubGl(false) })).toBeNull()
    const ext = createGpuTimer({ surface: detectGpuTimerSurface({ ctx: stubGl(true) }), now: () => t })
    t = 2000
    const extReading = ext.resolve()
    expect(extReading.source).toBe('extension')
    expect(extReading.p50).toBeCloseTo(4, 6)

    // With neither the value is CPU frame time, marked estimated.
    t = 3000
    const fallback = createGpuTimer({ now: () => t })
    fallback.frame(16.6)
    const estimated = fallback.resolve()
    expect(estimated.source).toBe('estimated')
    expect(estimated.p50).toBeCloseTo(16.6, 6)

    // No frame awaits a query: resolve is synchronous, a not-ready poll keeps nulls, and the
    // reading is recomputed at most once a second.
    let polls = 0
    const slow = createGpuTimer({ surface: { source: 'query', poll: () => { polls++; return null } }, now: () => t })
    t = 4000
    const first = slow.resolve()
    expect(first.p50).toBeNull()
    expect(first.source).toBe('query')
    t = 4500
    slow.resolve()
    expect(polls).toBe(1)

    // The ring reports p50 and p99 over the completed samples.
    const samples = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    let i = 0
    const ring = createGpuTimer({ surface: { source: 'query', poll: () => (i < samples.length ? samples[i++] : null) }, now: () => t })
    for (let k = 0; k < samples.length; k++) {
      t += 1000
      ring.resolve()
    }
    const final = ring.resolve()
    expect(final.p50).toBe(5)
    expect(final.p99).toBe(10)
  })
})
