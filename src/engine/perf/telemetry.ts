/**
 * @file telemetry.ts
 * @description Frame timing telemetry (CITY-PERF-R013.1): one frame interval
 * per display frame is recorded into a fixed ring of 600 samples. The report
 * derives frames per second (the median and the 1st percentile of fps) and
 * the frame time (p50, p95 and p99 in ms). `samplePerf` of CITY-PERF-R007
 * reads the same ring, so the HUD and the report agree.
 *
 * The ring is a fixed Float64Array with three counters but no per-frame
 * allocation, so recording costs far under 0.05 ms per frame.
 */
// spec: CITY-PERF-R013.1

import { percentile } from '../core/perf'

/** The number of recent frame intervals the ring keeps. */
export const FRAME_RING_SIZE = 600

const ring = new Float64Array(FRAME_RING_SIZE)
let head = 0
let size = 0

/**
 * Record one display frame's interval (ms). The ring keeps the last 600
 * intervals, overwriting the oldest.
 */
export function recordFrame(intervalMs: number): void {
  ring[head] = intervalMs
  head = (head + 1) % ring.length
  if (size < ring.length) size++
}

/** The kept intervals, oldest first (up to 600). */
export function frameIntervals(): number[] {
  const out = new Array<number>(size)
  const start = (head - size + ring.length) % ring.length
  for (let i = 0; i < size; i++) out[i] = ring[(start + i) % ring.length]
  return out
}

/** How many intervals the ring currently holds (<= 600). */
export function frameIntervalsCount(): number {
  return size
}

/** One frame-timing report over the ring's kept intervals. */
export interface TelemetryReport {
  /** The number of intervals the report measured. */
  samples: number
  /** Frame time in ms, p50. */
  frameTimeP50: number
  /** Frame time in ms, p95. */
  frameTimeP95: number
  /** Frame time in ms, p99. */
  frameTimeP99: number
  /** Frames per second as the median of per-frame fps. */
  fpsMedian: number
  /** Frames per second as the 1st percentile (the slowest frame the ring holds). */
  fpsP1: number
  /** The worst (longest) frame interval the ring holds, in ms. */
  worstMs: number
}

/**
 * The report over the ring's kept intervals. Frames with a non-positive or
 * non-finite interval are ignored — a stalled or garbage frame would poison
 * the fps percentiles.
 */
export function reportTelemetry(): TelemetryReport {
  const intervals = frameIntervals().filter((ms) => Number.isFinite(ms) && ms > 0)
  const samples = intervals.length
  const fps = intervals.map((ms) => 1000 / ms)
  return {
    samples,
    frameTimeP50: percentile(intervals, 50),
    frameTimeP95: percentile(intervals, 95),
    frameTimeP99: percentile(intervals, 99),
    fpsMedian: percentile(fps, 50),
    fpsP1: percentile(fps, 1),
    worstMs: samples > 0 ? Math.max(...intervals) : 0,
  }
}

/** Clear the ring (tests only). */
export function resetFrameRing(): void {
  head = 0
  size = 0
}
