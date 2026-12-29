// spec: CITY-PERF-R010.2
/**
 * @file shadows.ts
 * @description CITY-PERF-R010.2: the sun's shadow cascades per tier. `low`
 * casts none; `medium` 2 cascades of 1024 px reaching 150 m; `high` 3
 * cascades of 2048 px reaching 400 m. The maps are 32-bit depth targets —
 * 8 MB at `medium` and 48 MB at `high`, counted by CITY-PERF-R010.4. The
 * breaks use the practical scheme with lambda 0.7, the same scheme the
 * pinned `three` release ships. Only static buildings, vehicles and the
 * avatar cast; props, trees beyond 60 m and water do not. The maps update
 * every frame for the nearest cascade and every second frame for the
 * others.
 */
import type { QualityTier } from '../../arch/profiles'

/** The split scheme's lambda: the practical break leans 0.7 toward the logarithmic split. */
const SPLIT_LAMBDA = 0.7

/** A tree stands in the shadow map at most this far; beyond it the tree casts no shadow. */
const TREE_REACH_M = 60

/** The depth bytes of one shadow-map texel: the maps are 32-bit depth targets. */
const DEPTH_BYTES_PER_TEXEL = 4

/** One tier's shadow configuration: the cascades the sun's shadow renders for it. */
export interface ShadowTierConfig {
  /** The cascade count: 0 at `low`, 2 at `medium`, 3 at `high`. */
  cascades: number
  /** The shadow map edge in pixels: 1024 at `medium`, 2048 at `high`, 0 at `low`. */
  mapSizePx: number
  /** The reach of the last cascade in metres: 150 at `medium`, 400 at `high`. */
  reachM: number
  /**
   * The cascade breaks in metres, the last one the reach: the practical
   * scheme with lambda 0.7 over `[nearM, reachM]`, the same scheme the
   * pinned `three` release ships.
   */
  splitsM: number[]
}

/** A shadow caster the scene offers to the rule: its kind and how far it stands. */
export interface ShadowCaster {
  /** The caster's kind. Buildings, vehicles and the avatar cast; props, trees and water follow their own limit. */
  kind: 'building' | 'vehicle' | 'avatar' | 'prop' | 'tree' | 'water'
  /** How far the caster stands from the camera, in metres. */
  distanceM: number
}

/** The per-tier table: low none, medium 2 x 1024 px reaching 150 m, high 3 x 2048 px reaching 400 m. */
const TIER_SHADOWS: Record<QualityTier, { cascades: number; mapSizePx: number; reachM: number }> = {
  low: { cascades: 0, mapSizePx: 0, reachM: 0 },
  medium: { cascades: 2, mapSizePx: 1024, reachM: 150 },
  high: { cascades: 3, mapSizePx: 2048, reachM: 400 },
}

/**
 * Configure the sun's shadow cascades for one tier: the cascade count, map
 * size and reach follow the tier, and the breaks are the practical scheme
 * with lambda 0.7 over `[nearM, reachM]` — each interior break the uniform
 * split leaned 0.7 toward the logarithmic one, the last break the reach.
 * `low` configures no cascade. `applyTier` calls this (CITY-PERF-R006).
 */
export function configureShadows(tier: QualityTier, nearM: number): ShadowTierConfig {
  const t = TIER_SHADOWS[tier]
  const splitsM: number[] = []
  for (let i = 1; i <= t.cascades; i++) {
    if (i === t.cascades) {
      splitsM.push(t.reachM)
      continue
    }
    const uniform = nearM + (t.reachM - nearM) * (i / t.cascades)
    const log = nearM * (t.reachM / nearM) ** (i / t.cascades)
    splitsM.push(uniform + SPLIT_LAMBDA * (log - uniform))
  }
  return { cascades: t.cascades, mapSizePx: t.mapSizePx, reachM: t.reachM, splitsM }
}

/**
 * The shadow maps' bytes at their real size: one 32-bit depth target per
 * cascade, square in pixels — 8 MB at `medium`, 48 MB at `high` (CITY-PERF-R010.4 counts them).
 */
export function shadowMapBytes(config: ShadowTierConfig): number {
  return config.cascades * config.mapSizePx * config.mapSizePx * DEPTH_BYTES_PER_TEXEL
}

/**
 * Whether a caster casts: only static buildings, vehicles and the avatar
 * cast; props and water never cast, and a tree casts within 60 m of the
 * camera only.
 */
export function castsShadow(caster: ShadowCaster): boolean {
  switch (caster.kind) {
    case 'building':
    case 'vehicle':
    case 'avatar':
      return true
    case 'tree':
      return caster.distanceM <= TREE_REACH_M
    default:
      return false
  }
}

/**
 * Whether a cascade's shadow map refreshes on a frame: the nearest cascade
 * (0) updates every frame, the others every second frame.
 */
export function refreshesShadowMap(frame: number, cascade: number): boolean {
  return cascade === 0 || frame % 2 === 0
}