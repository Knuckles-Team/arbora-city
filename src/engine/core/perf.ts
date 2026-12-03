/**
 * @file perf.ts
 * @description The rings the Debug section reads (CITY-PERF-R011.6): frame
 * times, tick times, the step-to-frame lag and the applied event tail. Fixed
 * typed-array rings, so pushing allocates nothing per frame or per tick.
 */
// spec: CITY-PERF-R011.6
import type { SourceEvent } from './effects'
import type { DebugEvent } from './types'

/** A fixed ring of numbers. */
export class NumberRing {
  private readonly data: Float64Array
  private head = 0
  private size = 0

  constructor(capacity: number) {
    this.data = new Float64Array(capacity)
  }

  push(value: number): void {
    this.data[this.head] = value
    this.head = (this.head + 1) % this.data.length
    if (this.size < this.data.length) this.size++
  }

  /** The kept values, oldest first. */
  values(): number[] {
    const out: number[] = []
    const start = (this.head - this.size + this.data.length) % this.data.length
    for (let i = 0; i < this.size; i++) out.push(this.data[(start + i) % this.data.length])
    return out
  }

  get length(): number {
    return this.size
  }
}

/** The `p`th percentile (0 to 100) of `values`; 0 for none. */
export function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))
  return sorted[index]
}

/** The tick-rate window. */
export const TICK_RATE_WINDOW_MS = 5000
/** Frames the lag percentiles cover. */
export const LAG_FRAMES = 120
/** Events the Debug section lists. */
export const EVENT_TAIL = 20

/** Ticks per second over the last 5 s, measured from tick timestamps in ms. */
export function tickRate(tickTimesMs: readonly number[], nowMs: number): number {
  const from = nowMs - TICK_RATE_WINDOW_MS
  let count = 0
  let first = nowMs
  for (const t of tickTimesMs) {
    if (t > from && t <= nowMs) {
      count++
      if (t < first) first = t
    }
  }
  if (count < 2) return count
  const span = Math.min(TICK_RATE_WINDOW_MS, nowMs - first) / 1000
  return span > 0 ? (count - 1) / span : 0
}

/** The newest `EVENT_TAIL` events, newest first, with attribute keys and never their values. */
export function eventTail(events: readonly SourceEvent[]): DebugEvent[] {
  const out: DebugEvent[] = []
  for (let i = events.length - 1; i >= 0 && out.length < EVENT_TAIL; i--) {
    const e = events[i]
    out.push({ seq: e.seq, kind: e.kind, state: e.state, role: e.subject?.role ?? null, at: e.at, attrKeys: Object.keys(e.attrs).sort() })
  }
  return out
}
