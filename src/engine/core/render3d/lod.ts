/**
 * @file lod.ts
 * @description CITY-PERF-R004 — distance levels of detail: each placed
 * family switches LOD at its catalog `lodDistancesM`, multiplied by 0.6
 * at `low`, 1.0 at `medium` and 1.5 at `high`. Batched and instanced
 * families switch per chunk by the chunk centre distance. Pure functions:
 * the frame loop calls `updateLods(camera, tier, families)` and reads one
 * level per placed family, and the same input gives the same output.
 */
// spec: CITY-PERF-R004
import type { QualityTier } from '../../arch/profiles'

/** The tier multiplier applied to the catalog switch distances. */
export const TIER_LOD_SCALE: Record<QualityTier, number> = { low: 0.6, medium: 1.0, high: 1.5 }

/**
 * One placed family the frame switches: the id its level keys on, the
 * family's catalog `lodDistancesM` (its category's switch distances in
 * metres, ascending), and where it stands — for a batched or instanced
 * family the chunk centre it switches by.
 */
export interface PlacedFamily {
  id: string
  distancesM: readonly number[]
  x: number
  z: number
}

/** The catalog switch distances scaled by one tier's multiplier. */
export function scaledDistances(distancesM: readonly number[], tier: QualityTier): number[] {
  const scale = TIER_LOD_SCALE[tier]
  return distancesM.map((d) => d * scale)
}

/** The level a distance shows: the last switch distance it has reached. */
export function lodLevelAt(distanceM: number, distances: readonly number[]): number {
  let level = 0
  for (let i = 1; i < distances.length; i++) if (distanceM >= distances[i]) level = i
  return level
}

/**
 * One frame's levels: each placed family's level at its distance from the
 * camera, with the catalog distances scaled by the tier. Pure — it holds
 * no state between frames, and the same input gives the same output.
 */
export function updateLods(camera: { x: number; z: number }, tier: QualityTier, families: readonly PlacedFamily[]): Record<string, number> {
  const levels: Record<string, number> = {}
  for (const f of families) {
    const dx = f.x - camera.x
    const dz = f.z - camera.z
    levels[f.id] = lodLevelAt(Math.sqrt(dx * dx + dz * dz), scaledDistances(f.distancesM, tier))
  }
  return levels
}