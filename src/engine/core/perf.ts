/**
 * @file perf.ts
 * @description The rings the HUD reads (CITY-PERF-R007, R011.6): frame
 * times, tick times, the step-to-frame lag and the applied event tail, and
 * `samplePerf`, which turns them and the renderer's counters into the one
 * `PerfSample` the performance HUD shows and `CityHandle.getPerf()` returns.
 * Fixed typed-array rings, so pushing allocates nothing per frame or per tick.
 */
// spec: CITY-PERF-R011.6, CITY-PERF-R007
import type { QualityTier } from '../arch/profiles'
import { memoryBudgetMB } from './budgets'
import type { SourceEvent } from './effects'
import { GROWTH_RULES } from './growth'
import type { ShadowTierConfig } from './render3d/shadows'
import type { CityRenderDiagnostics, DebugEvent, EngineNumbers, PerfSample } from './types'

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

/** Frames the frames-per-second percentiles cover. */
export const FPS_FRAMES = 120

/** The chunks of the streamed neighbourhood grid (CITY-WORLD-R041) that hold at least one building. */
export function loadedChunks(buildings: readonly { x: number; z: number }[]): number {
  const edge = GROWTH_RULES.cellPitch * GROWTH_RULES.chunkCells
  const keys = new Set<string>()
  for (const b of buildings) keys.add(`${Math.floor(b.x / edge)},${Math.floor(b.z / edge)}`)
  return keys.size
}

/** The JavaScript heap in MiB, or 0 where the browser does not report it. */
export function jsHeapMiB(): number {
  const memory = (performance as { memory?: { usedJSHeapSize: number } }).memory
  return memory ? memory.usedJSHeapSize / (1024 * 1024) : 0
}

export interface PerfInput {
  readonly diagnostics: CityRenderDiagnostics
  /** Frame times in ms, oldest first; the last `FPS_FRAMES` count. */
  readonly frameMs: readonly number[]
  readonly view: '3d' | '2d'
  readonly engineRefusals: PerfSample['engineRefusals']
  readonly buildings: readonly { x: number; z: number }[]
  /** The numbers of the last snapshot the simulation worker posted (CITY-PERF-R014.4). */
  readonly engine?: EngineNumbers
  /** The snapshot transport in use (CITY-RUNTIME-R001.3). */
  readonly snapshotTransport: PerfSample['snapshotTransport']
}

/** The one sample both the HUD and `getPerf()` show: fps as p50 and p1 over 120 frames, the last frame time, and the counters. */
export function samplePerf(input: PerfInput): PerfSample {
  const frames = input.frameMs.slice(-FPS_FRAMES)
  const per = (ms: number): number => (ms > 0 ? 1000 / ms : 0)
  return {
    ...input.diagnostics,
    view: input.view,
    fpsP50: per(percentile(frames, 50)),
    // the slowest 1% of frames is the 99th percentile of frame time
    fpsP1: per(percentile(frames, 99)),
    frameMs: frames.length ? frames[frames.length - 1] : 0,
    jsHeapMiB: jsHeapMiB(),
    chunks: loadedChunks(input.buildings),
    physicsTickMs: input.engine?.physicsTickMs ?? 0,
    crowdTickMs: input.engine?.crowdTickMs ?? 0,
    crowdAgents: input.engine?.crowdAgents ?? 0,
    wasmMemoryMiB: input.engine?.wasmMemoryMiB ?? 0,
    engineRefusals: input.engineRefusals,
    snapshotTransport: input.snapshotTransport,
  }
}

/** The measured trigger of CITY-PERF-R015: the numbers past which the mixer is revisited, per profile. */
export const ANIMATION_TRIGGER = {
  phone: { animationMs: 4.0, skinnedVisible: 150 },
  laptop: { animationMs: 1.5, skinnedVisible: 300 },
} as const

/**
 * The refusal `ANIMATION_REVISIT` with the numbers when a profile's mixer time or visible skinned count exceeds its trigger,
 * else null. `desktop` and `software` use the `laptop` numbers.
 */
export function animationTrigger(profile: string, sample: Pick<PerfSample, 'animationMs' | 'skinnedVisible'>): string | null {
  const limit = profile === 'phone' ? ANIMATION_TRIGGER.phone : ANIMATION_TRIGGER.laptop
  if (sample.animationMs <= limit.animationMs && sample.skinnedVisible <= limit.skinnedVisible) return null
  return `ANIMATION_REVISIT ${JSON.stringify({ profile, animationMs: sample.animationMs, skinnedVisible: sample.skinnedVisible, limit })}`
}

// spec: CITY-PERF-R009 -- the leak monitor: after each chunk unload the
// renderer's counters answer to the sum expected for the loaded chunks
// plus the fixed scene, and a difference names the kept geometry.
/** The counts of one leak check: what the renderer holds, and what the loaded chunks plus the fixed scene expect. */
export interface LeakCounts {
  geometries: number
  textures: number
}

/** The `perf.leak` handle event's payload: the counts and the difference. */
export interface PerfLeakEvent {
  geometries: number
  textures: number
  expectedGeometries: number
  expectedTextures: number
  geometryDelta: number
  textureDelta: number
}

/**
 * After each chunk unload, compare what the renderer holds with the sum
 * expected for the loaded chunks plus the fixed scene: a difference emits
 * the handle event `perf.leak` with the counts and logs one warning. Pure:
 * the caller supplies the counts and the emitter, and the same input gives
 * the same output.
 */
export function checkLeaks(observed: LeakCounts, expected: LeakCounts, emit: (event: 'perf.leak', payload: PerfLeakEvent) => void): void {
  const geometryDelta = observed.geometries - expected.geometries
  const textureDelta = observed.textures - expected.textures
  if (geometryDelta === 0 && textureDelta === 0) return
  emit('perf.leak', {
    geometries: observed.geometries,
    textures: observed.textures,
    expectedGeometries: expected.geometries,
    expectedTextures: expected.textures,
    geometryDelta,
    textureDelta,
  })
  console.warn(`perf.leak: geometries ${observed.geometries} (expected ${expected.geometries}), textures ${observed.textures} (expected ${expected.textures})`)
}

// spec: CITY-PERF-R010.4 -- the memory check: over a tier's GPU budget the
// chunk load radius shrinks by 1 (at least to 1) and one `perf.memory`
// reports the measured and the budget values; under 80% of the budget for
// 30 s the radius grows back by 1, never past its base.
/** The `perf.memory` handle event's payload: the measured and the budget values. */
export interface PerfMemoryEvent {
  /** The measured GPU memory in MB: the sum of the byte sizes of the live geometries and textures. */
  measuredMB: number
  /** The tier's GPU budget in MB. */
  budgetMB: number
  /** The chunk load radius the check left standing. */
  radius: number
}

/** Bytes per texel a depth target counts at when its format is unknown (R010.4). */
const DEPTH_BYTES_PER_TEXEL = 4

/** The fraction of the budget under which the radius grows back (R010.4). */
const UNDER_BUDGET_FRACTION = 0.8

/** The ms the measured memory must stay under 80% of the budget to grow back (R010.4). */
const GROW_BACK_MS = 30_000

/**
 * The memory a depth target occupies, in MB: width x height x bytes per
 * texel. A format that is unknown counts 4 bytes per texel (R010.4), so
 * the shadow maps of R010.2 — 0 cascades at `low`, 2 x 1024 square at
 * `medium`, 3 x 2048 square at `high` — read 0, 8 and 48 MB.
 */
export function depthTargetMB(widthPx: number, heightPx: number, bytesPerTexel: number | null = null): number {
  const bytes = bytesPerTexel ?? DEPTH_BYTES_PER_TEXEL
  return (widthPx * heightPx * bytes) / (1024 * 1024)
}

/** The memory the shadow maps of CITY-PERF-R010.2 occupy: one depth target per cascade (R010.4). */
export function shadowMemoryMB(shadows: ShadowTierConfig): number {
  return shadows.cascades * depthTargetMB(shadows.mapSizePx, shadows.mapSizePx)
}

/**
 * The chunk load radius state the memory check adjusts: the radius it
 * stands at, the base radius it grows back to (the tier's base of
 * CITY-PERF-R003), and the ms the measured memory first fell under 80% of
 * the budget. The state is a value: one check returns the state after it,
 * and the caller holds the state it reads.
 */
export interface MemoryRadiusState {
  /** The chunk load radius the check stands at. */
  readonly radius: number
  /** The radius the state opened at; the growth never passes it. */
  readonly baseRadius: number
  /** The ms the measured memory first fell under 80% of the budget; null when it did not or no longer does. */
  readonly underSinceMs: number | null
}

/** The radius state at the tier's base radius (R003: 2, 3 and 4). */
export function createMemoryRadiusState(baseRadius: number): MemoryRadiusState {
  return { radius: baseRadius, baseRadius, underSinceMs: null }
}

/**
 * One memory check (CITY-PERF-R010.4): over the tier's GPU budget the
 * radius shrinks by 1 — at least to 1 — and one `perf.memory` reports the
 * measured and the budget values; under 80% of the budget for 30 s the
 * radius grows back by 1, never past its base. Between the two the radius
 * stands and the under-budget evidence restarts. Pure: the caller supplies
 * the state, the measured megabytes and the emitter, and the same input
 * gives the same output.
 */
export function checkMemory(
  state: MemoryRadiusState,
  tier: QualityTier,
  measuredMB: number,
  nowMs: number,
  emit: (event: 'perf.memory', payload: PerfMemoryEvent) => void,
): MemoryRadiusState {
  const budgetMB = memoryBudgetMB[tier].gpu
  if (measuredMB > budgetMB) {
    const radius = Math.max(1, state.radius - 1)
    emit('perf.memory', { measuredMB, budgetMB, radius })
    return { radius, baseRadius: state.baseRadius, underSinceMs: null }
  }
  if (measuredMB < budgetMB * UNDER_BUDGET_FRACTION) {
    const underSinceMs = state.underSinceMs ?? nowMs
    if (nowMs - underSinceMs >= GROW_BACK_MS) {
      return { radius: Math.min(state.baseRadius, state.radius + 1), baseRadius: state.baseRadius, underSinceMs: null }
    }
    return { ...state, underSinceMs }
  }
  return { ...state, underSinceMs: null }
}
