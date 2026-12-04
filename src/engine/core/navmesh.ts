/**
 * @file navmesh.ts
 * @description `buildNavmesh(chunk)`: the tile of one chunk with its failure policy (CITY-TRAFFIC-R008.1,
 * R008.8). It runs in a generation pool worker and calls `buildNavTile`. A build that throws, exceeds
 * the polygon limit, or exceeds the `navTileBuildMs` budget four times in a row returns
 * `NAV_TILE_FAILED`. `installTile` is the simulation worker's side: it adds a good tile at a tick
 * boundary, keeps the old tile after a failure and records the failure for the performance HUD.
 */
import { buildNavTile, type NavTileCache } from '../nav/recast/tiles'
import type { NavWorld } from '../nav/recast/navWorld'
import {
  NAV_CONFIG,
  NAV_LIMITS_LAPTOP,
  NavTileFailedError,
  type ChunkId,
  type NavConfig,
  type NavLimits,
  type NavTile,
  type NavTileFailure,
  type NavTileInput,
} from '../nav/types'

/** One chunk's walkable surface and blocking geometry. */
export type NavChunk = NavTileInput

/** Consecutive over-budget builds that fail a tile. */
export const NAV_BUDGET_STRIKES = 4

/** Options of one build. */
export interface BuildNavmeshOptions {
  readonly config?: NavConfig
  readonly limits?: NavLimits
  /** A millisecond clock; tests pass a fake. */
  readonly now?: () => number
  readonly cache?: NavTileCache | null
}

const overruns = new Map<ChunkId, number>()

/** Forget the over-budget counters (tests only). */
export const resetNavBudgetForTests = (): void => overruns.clear()

/** True when the value is the refusal of a failed build. */
export const isNavTileFailure = (value: NavTile | NavTileFailure): value is NavTileFailure => (value as NavTileFailure).code === 'NAV_TILE_FAILED'

/**
 * Build the tile of one chunk, or return `NAV_TILE_FAILED` with the reason.
 * @spec CITY-TRAFFIC-R008.1, CITY-TRAFFIC-R008.8
 */
// spec: CITY-TRAFFIC-R008.1, CITY-TRAFFIC-R008.8
export function buildNavmesh(chunk: NavChunk, options: BuildNavmeshOptions = {}): NavTile | NavTileFailure {
  const now = options.now ?? (() => performance.now())
  const limits = options.limits ?? NAV_LIMITS_LAPTOP
  const started = now()
  try {
    const tile = buildNavTile(chunk, options.config ?? NAV_CONFIG, options.cache)
    if (now() - started > limits.navTileBuildMs) {
      const strikes = (overruns.get(chunk.chunkId) ?? 0) + 1
      overruns.set(chunk.chunkId, strikes)
      if (strikes >= NAV_BUDGET_STRIKES) return { code: 'NAV_TILE_FAILED', chunkId: chunk.chunkId, reason: 'budget' }
    } else {
      overruns.delete(chunk.chunkId)
    }
    return tile
  } catch (error) {
    const reason = error instanceof NavTileFailedError ? error.reason : 'build'
    return { code: 'NAV_TILE_FAILED', chunkId: chunk.chunkId, reason }
  }
}

/** What `installTile` did. */
export type InstallOutcome = 'added' | 'replaced' | 'kept-old' | 'unwalkable'

/**
 * The simulation worker's step: add a built tile, or skip the add after a failure.
 * `onChanged` runs after a tile was added or replaced (`CITY-NPC-R015`).
 * @spec CITY-TRAFFIC-R008.8
 */
// spec: CITY-TRAFFIC-R008.8
export function installTile(world: NavWorld, result: NavTile | NavTileFailure, onChanged?: (chunkId: ChunkId) => void): InstallOutcome {
  if (isNavTileFailure(result)) {
    const had = world.hasTile(result.chunkId)
    world.markFailed(result.chunkId, result.reason)
    return had ? 'kept-old' : 'unwalkable'
  }
  const had = world.hasTile(result.chunkId)
  if (!world.addTile(result)) {
    world.markFailed(result.chunkId, 'build')
    return world.hasTile(result.chunkId) ? 'kept-old' : 'unwalkable'
  }
  onChanged?.(result.chunkId)
  return had ? 'replaced' : 'added'
}
