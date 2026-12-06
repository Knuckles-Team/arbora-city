/**
 * @file passTimer.ts
 * @description CITY-PERF-R010.1: the per-pass millisecond timer. The renderer tags each pass with one of
 * the eight names of the budget table (`BUDGETS.passBudgetsMs`); `begin` and `end` record the duration
 * into a bounded ring per pass without allocating, and the percentiles read the ring on demand (at most
 * once a second off the frame path). The wiring that wraps every pass and feeds the tier controller is
 * CITY-PERF-R010.5.
 */
// spec: CITY-PERF-R010.1
import { BUDGETS } from './budgets'

/** One taggable pass: a key of the per-pass budget table. */
export type PassName = keyof typeof BUDGETS.passBudgetsMs

/** The eight pass names, in budget-table order. */
export const PASS_NAMES = Object.keys(BUDGETS.passBudgetsMs) as PassName[]

/** The ring capacity: the same 120-frame window the frame tracker and the GPU timer use. */
const RING = 120

/** The per-pass timer: `begin`/`end` on the frame path, the percentiles off it. */
export interface PassTimer {
  /** Mark the start of one tagged pass. Allocation-free: a slot write on the frame path. */
  begin(name: PassName): void
  /** Mark the end of one tagged pass and record its duration into the ring. Allocation-free. */
  end(name: PassName): void
  /** The median recorded duration of the pass in ms, or null before the first sample. */
  p50(name: PassName): number | null
  /** The 99th percentile recorded duration of the pass in ms, or null before the first sample. */
  p99(name: PassName): number | null
  /** The most recent recorded duration of the pass in ms, or null before the first sample. */
  latest(name: PassName): number | null
  /** Clear every ring: tests and the fidelity hold start from an empty window. */
  reset(): void
}

/**
 * One timer instance over its own rings. The clock is injectable so a test drives the percentiles
 * with known durations; the render loop uses the singleton, which reads `performance.now()`.
 */
export function createPassTimer(now: () => number = () => performance.now()): PassTimer {
  const index = new Map<PassName, number>(PASS_NAMES.map((name, i) => [name, i]))
  const rings = PASS_NAMES.map(() => new Float64Array(RING))
  const scratch = PASS_NAMES.map(() => new Float64Array(RING))
  const heads = new Int32Array(PASS_NAMES.length)
  const fills = new Int32Array(PASS_NAMES.length)
  const starts = new Float64Array(PASS_NAMES.length).fill(NaN)

  function percentile(name: PassName, q: number): number | null {
    const i = index.get(name)
    if (i === undefined) return null
    const n = Math.min(fills[i], RING)
    if (n === 0) return null
    const buf = scratch[i]
    buf.set(rings[i].subarray(0, n))
    // Sort only the filled slice: the rest of the scratch buffer holds padding, and sorting
    // the whole buffer would sort that padding to the front.
    buf.subarray(0, n).sort()
    const at = Math.min(n - 1, Math.max(0, Math.ceil(q * n) - 1))
    return buf[at]
  }

  return {
    begin(name: PassName): void {
      const i = index.get(name)
      if (i === undefined) return
      starts[i] = now()
    },
    end(name: PassName): void {
      const i = index.get(name)
      if (i === undefined) return
      const start = starts[i]
      if (Number.isNaN(start)) return
      starts[i] = NaN
      const head = heads[i]
      rings[i][head] = now() - start
      heads[i] = (head + 1) % RING
      if (fills[i] < RING) fills[i]++
    },
    p50(name: PassName): number | null {
      return percentile(name, 0.5)
    },
    p99(name: PassName): number | null {
      return percentile(name, 0.99)
    },
    latest(name: PassName): number | null {
      const i = index.get(name)
      if (i === undefined || fills[i] === 0) return null
      return rings[i][(heads[i] - 1 + RING) % RING]
    },
    reset(): void {
      heads.fill(0)
      fills.fill(0)
      starts.fill(NaN)
      for (const ring of rings) ring.fill(0)
    },
  }
}

/** The singleton the render loop tags with. */
export const passTimer: PassTimer = createPassTimer()
