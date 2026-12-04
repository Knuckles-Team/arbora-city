/**
 * @file perf.ts
 * @description The rings the Debug section reads (CITY-PERF-R011.6): frame
 * times, tick times, the step-to-frame lag and the applied event tail. Fixed
 * typed-array rings, so pushing allocates nothing per frame or per tick.
 */
// spec: CITY-PERF-R011.6
import type { SourceEvent } from './effects'
import type { CityRenderDiagnostics, DebugEvent } from './types'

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

// --- CITY-PERF-R007: the performance sample behind the F3 HUD ---------------------

/** Frames the HUD covers: frames per second as p50 and p1 over 120 frames. */
export const PERF_HUD_FRAMES = 120

/** One measurement of the renderer and its performance (CITY-PERF-R007). */
export interface PerfSample extends CityRenderDiagnostics {
  view: '3d' | '2d'
  /** The backend the renderer runs on (CITY-RENDER-R001.1). */
  backend: 'webgpu' | 'webgl2' | 'none'
  /** Frames per second as p50 over the last 120 frames. */
  fpsP50: number
  /** Frames per second as p1 over the last 120 frames. */
  fpsP1: number
  /** Frame time in ms as p50 over the last 120 frames. */
  frameTimeMs: number
  /** JS heap in MB, or null when the source is absent. */
  heapMB: number | null
  /** Chunks loaded in the current frame. */
  loadedChunks: number
}

export interface PerfFrameInput {
  /** Frame times in ms, oldest first (may be shorter than the window). */
  frameTimesMs: readonly number[]
  /** Renderer diagnostics (draw calls, triangles, geometries, textures, tier, ...). */
  diagnostics: CityRenderDiagnostics
  view: '3d' | '2d'
  /** The backend the renderer runs on. */
  backend: 'webgpu' | 'webgl2' | 'none'
  /** JS heap in MB, null when absent. */
  heapMB: number | null
  loadedChunks: number
}

/**
 * The one place the performance sample is built: the HUD panel and
 * `CityHandle.getPerf()` read the same value. Frame times come off the ring;
 * everything else is the renderer's diagnostics.
 */
export function samplePerf(input: PerfFrameInput): PerfSample {
  const frameTimes = input.frameTimesMs.slice(-PERF_HUD_FRAMES)
  // Frames with a non-positive or non-finite time are excluded — a stalled
  // frame would poison the fps percentiles.
  const fps = frameTimes
    .filter((ms) => Number.isFinite(ms) && ms > 0)
    .map((ms) => 1000 / ms)
  const d = input.diagnostics
  return {
    tier: d.tier,
    backend: input.backend,
    drawCalls: d.drawCalls,
    triangles: d.triangles,
    geometries: d.geometries,
    textures: d.textures,
    programs: d.programs,
    avgFps: d.avgFps,
    floorFps: d.floorFps,
    slowFrames: d.slowFrames,
    view: input.view,
    fpsP50: percentile(fps, 50),
    fpsP1: percentile(fps, 1),
    frameTimeMs: percentile(frameTimes.filter((ms) => Number.isFinite(ms)), 50),
    heapMB: input.heapMB,
    loadedChunks: input.loadedChunks,
  }
}

/** Read the JS heap in MB; null when `performance.memory` is absent. */
export function jsHeapMB(): number | null {
  const mem = (performance as unknown as { memory?: { usedJSHeapSize?: unknown } }).memory
  if (mem && typeof mem.usedJSHeapSize === 'number' && Number.isFinite(mem.usedJSHeapSize)) {
    return mem.usedJSHeapSize / (1024 * 1024)
  }
  return null
}

/** The HUD lines for one sample — the exact text `CityHandle.getPerf()` shows. */
export function perfLines(sample: PerfSample): string[] {
  const fixed = (v: number, digits = 1): string => (Number.isFinite(v) ? v.toFixed(digits) : '-')
  return [
    `FPS: ${fixed(sample.fpsP50)} (p1 ${fixed(sample.fpsP1)})`,
    `Frame time: ${fixed(sample.frameTimeMs)} ms (p50)`,
    `Draw calls: ${sample.drawCalls}`,
    `Triangles: ${sample.triangles}`,
    `Geometries: ${sample.geometries}`,
    `Textures: ${sample.textures}`,
    `JS heap: ${sample.heapMB === null ? 'n/a' : `${fixed(sample.heapMB)} MB`}`,
    `Loaded chunks: ${sample.loadedChunks}`,
    `Tier: ${sample.tier}`,
    `Backend: ${sample.backend}`,
  ]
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
