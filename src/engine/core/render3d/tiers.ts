// spec: OVERSTORY-DESIGN-R012.1, CITY-PERF-R006
/**
 * @file tiers.ts
 * @description The declared 3D quality tiers (OVERSTORY-DESIGN-R012.1),
 * moved from `src/engine/scene3d/tiers.ts` and merged with the quality
 * application of CITY-PERF-R006: `applyTier` resolves one quality setting —
 * a declared tier or `auto` — and the sun's shadow cascades follow the
 * effective tier (CITY-PERF-R010.2). Each tier lists exactly the passes it
 * keeps; a scene that cannot hold a tier's frame-time budget drops to the
 * next declared tier, never to unlit, untextured or unanimated geometry.
 * The low tier still keeps image-based environment lighting and tone
 * mapping, so "lower fidelity" never means "flat and unlit" (R012).
 *
 * The scene uses the baked vertex AO of CITY-KIT-R006, one hemisphere
 * light and one directional light: no screen-space ambient occlusion pass
 * exists at any tier. The `auto` tier starts at `medium`, measures the p50
 * GPU frame time (CITY-PERF-R010.3) over the first 5 s, and steps down
 * when it is above 8.3 ms or up when it is below 5.0 ms, at most once per
 * 10 s.
 */
import { configureShadows, type ShadowTierConfig } from './shadows'

/** The pass ids a quality tier can keep or drop. */
export type PassId = 'shadows' | 'ao' | 'bloom' | 'toneMapping' | 'environment' | 'antialiasing' | 'fog' | 'sky'

/** The quality tier names, best to worst. */
export type TierName = 'high' | 'medium' | 'low'

/** One declared quality tier and the passes it keeps. */
export interface QualityTier {
  /** Stable name. */
  name: TierName
  /** Exactly the passes this tier keeps; everything not listed is dropped. */
  passes: Record<PassId, boolean>
  /** The shadow-map resolution this tier renders at; 0 where the tier casts none (CITY-PERF-R010.2). */
  shadowMapSize: number
  /**
   * The frame-time budget (ms) this tier must hold at p95. Exceeding it drops
   * the scene to the next declared tier (R012.1). Every tier targets the
   * 16.7 ms / 60 fps interaction cadence; lower tiers remove visual passes.
   */
  maxFrameMs: number
}

/**
 * The three declared tiers (R012.1). The pass sets are the acceptance: the
 * bound test `pipeline.test.ts::passes_per_tier` verifies each tier enables
 * exactly its declared passes. The low tier keeps `environment` and
 * `toneMapping` on purpose — dropping them would render the scene unlit,
 * which R012 forbids even at the lowest tier. The low tier casts no shadow
 * (CITY-PERF-R010.2), so it declares no shadow map.
 */
export const TIERS: Record<TierName, QualityTier> = {
  high: {
    name: 'high',
    passes: {
      shadows: true,
      ao: true,
      bloom: true,
      toneMapping: true,
      environment: true,
      antialiasing: true,
      fog: true,
      sky: true,
    },
    shadowMapSize: 2048,
    // 60 fps on the reference GPU (R012.9).
    maxFrameMs: 16.7,
  },
  medium: {
    name: 'medium',
    passes: {
      shadows: true,
      ao: false,
      bloom: true,
      toneMapping: true,
      environment: true,
      antialiasing: true,
      fog: true,
      sky: true,
    },
    shadowMapSize: 1024,
    // The default interactive tier targets 60 fps.
    maxFrameMs: 16.7,
  },
  low: {
    name: 'low',
    passes: {
      shadows: false,
      ao: false,
      bloom: false,
      toneMapping: true,
      environment: true,
      antialiasing: false,
      fog: true,
      sky: true,
    },
    // The low tier casts no cascade (CITY-PERF-R010.2): no shadow map.
    shadowMapSize: 0,
    // Last-resort quality still targets 60 fps.
    maxFrameMs: 16.7,
  },
}

/** Best to worst; the order a scene drops through when it loses frame budget. */
export const TIER_ORDER: TierName[] = ['high', 'medium', 'low']

/**
 * Choose the tier for a measured p95 frame time (R012.1). An operator
 * override wins over the measured selection. Otherwise the scene keeps the
 * current tier while its budget holds and drops to the next declared tier
 * when the p95 exceeds it — it never promotes back up on its own, so the
 * tier does not flap frame to frame. `p95FrameMs` of null means there is not
 * enough evidence yet and the current tier is kept.
 */
export function selectTier(p95FrameMs: number | null, current: TierName, override: TierName | null = null): TierName {
  if (override) return override
  if (p95FrameMs === null) return current
  let tier: TierName = current
  for (;;) {
    const budget = TIERS[tier].maxFrameMs
    if (p95FrameMs <= budget) return tier
    const idx = TIER_ORDER.indexOf(tier)
    if (idx >= TIER_ORDER.length - 1) return tier // already at the lowest declared tier
    tier = TIER_ORDER[idx + 1]
  }
}

/** The pass ids a tier keeps, as a stable array (for tests and the HUD). */
export function keptPasses(tier: TierName): PassId[] {
  const out: PassId[] = []
  for (const id of [
    'shadows',
    'ao',
    'bloom',
    'toneMapping',
    'environment',
    'antialiasing',
    'fog',
    'sky',
  ] as PassId[]) {
    if (TIERS[tier].passes[id]) out.push(id)
  }
  return out
}

// spec: CITY-PERF-R006 -- the quality application: one setting resolves to
// one effective tier whose shadow cascades follow the tier, and the `auto`
// tier steps with the measured p50 GPU frame time.

/** The quality setting a mount asks for: a declared tier or `auto`. */
export type QualitySetting = TierName | 'auto'

/** The p50 frame time (ms) above which the auto tier steps down. */
const AUTO_DOWN_MS = 8.3
/** The p50 frame time (ms) below which the auto tier steps up. */
const AUTO_UP_MS = 5.0
/** The auto tier measures the first window over 5 s. */
const AUTO_FIRST_WINDOW_MS = 5_000
/** The auto tier steps at most once every 10 s. */
const AUTO_STEP_INTERVAL_MS = 10_000

/**
 * The auto tier's state: the tier it stands at, the p50 readings of the
 * current evidence window and the moment of its last step. The state is a
 * value: one observation returns the state after it, and the caller holds
 * the state it reads.
 */
export interface AutoTierState {
  /** The tier the auto tier stands at; it starts at `medium`. */
  readonly tier: TierName
  /** The steps taken so far. */
  readonly steps: number
  /** The p50 readings of the current evidence window, oldest first. */
  readonly evidence: readonly number[]
  /** The ms the current evidence window opened at. */
  readonly windowStartMs: number
  /** The ms of the last step; null until the first step. */
  readonly lastStepMs: number | null
}

/** The auto tier's opening state: it starts at `medium` with no evidence. */
export function createAutoTierState(): AutoTierState {
  return { tier: 'medium', steps: 0, evidence: [], windowStartMs: 0, lastStepMs: null }
}

/** The p50 of the window's readings: the median of the sorted evidence. */
function windowP50(evidence: readonly number[]): number {
  const sorted = [...evidence].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[mid] as number
  return ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2
}

/**
 * One p50 GPU frame time reading (ms) of the auto tier at `nowMs` (ms):
 * the reading joins the evidence window and the tier steps when the rules
 * allow — down when the window's p50 is above 8.3 ms, up when it is below
 * 5.0 ms, the first step after the first 5 s of measurement and at most
 * once every 10 s after it. The low tier is the floor and the high tier is
 * the ceiling. Pure: it returns the state after the reading.
 */
export function autoTierObserve(state: AutoTierState, p50Ms: number, nowMs: number): AutoTierState {
  const evidence = [...state.evidence, p50Ms]
  const since = state.lastStepMs === null ? nowMs - state.windowStartMs : nowMs - state.lastStepMs
  const need = state.lastStepMs === null ? AUTO_FIRST_WINDOW_MS : AUTO_STEP_INTERVAL_MS
  if (since < need) return { ...state, evidence }
  const p50 = windowP50(evidence)
  const idx = TIER_ORDER.indexOf(state.tier)
  let next = state.tier
  if (p50 > AUTO_DOWN_MS && idx < TIER_ORDER.length - 1) next = TIER_ORDER[idx + 1] as TierName
  else if (p50 < AUTO_UP_MS && idx > 0) next = TIER_ORDER[idx - 1] as TierName
  if (next === state.tier) return { ...state, evidence }
  return { tier: next, steps: state.steps + 1, evidence: [], windowStartMs: nowMs, lastStepMs: nowMs }
}

/** One tier application: what was asked, what stands and the tier's shadows. */
export interface TierApplication {
  /** The setting asked for. */
  readonly setting: QualitySetting
  /** The effective tier: `auto` resolves through the auto tier's state. */
  readonly tier: TierName
  /** The sun's shadow cascades of the effective tier (CITY-PERF-R010.2). */
  readonly shadows: ShadowTierConfig
}

/**
 * Apply one quality setting (CITY-PERF-R006): the scene keeps the baked
 * vertex AO of CITY-KIT-R006 — no screen-space pass exists — and the sun's
 * shadow cascades follow the effective tier (CITY-PERF-R010.2). `auto`
 * resolves through the auto tier's state; without one it stands at its
 * start, `medium`. The application never refuses.
 */
export function applyTier(setting: QualitySetting, nearM: number, auto: AutoTierState | null = null): TierApplication {
  const tier: TierName = setting === 'auto' ? (auto?.tier ?? 'medium') : setting
  return { setting, tier, shadows: configureShadows(tier, nearM) }
}
