/**
 * @file types.ts
 * @description The navigation seam (CITY-ARCH-R020.3). Every exported function
 * of `src/engine/nav/recast/` takes and returns only these types: plain
 * numbers, typed arrays and our own ids. No upstream type or handle appears
 * here, in `src/game/`, in `SimState` or in a save.
 */

import { sha256Text } from './sha256'

/** Our id of one crowd agent or navmesh tile. Never an upstream handle. */
export type NavId = number

/** A position in metres: x, y, z. */
export type NavVec3 = readonly [number, number, number]

/** A walking path as flat x, y, z triples. */
export type NavPath = Float32Array

/** Our id of one polygon, valid until the tile that holds it changes. Never an upstream handle. */
export type NavPolyId = number

/** Our id of one chunk (`CITY-TRAFFIC-R008.1`). */
export type ChunkId = string

/** An axis-aligned box on the ground: minimum and maximum corners in metres. */
export interface NavBox {
  readonly min: NavVec3
  readonly max: NavVec3
}

/** A rectangle on the ground plane: x and z extents in metres. */
export interface NavRect {
  readonly minX: number
  readonly minZ: number
  readonly maxX: number
  readonly maxZ: number
}

/** One building door: the sidewalk point, the door point, and our door id (the off-mesh user id). */
export interface NavDoor {
  readonly id: number
  readonly sidewalk: NavVec3
  readonly door: NavVec3
}

/** The input of one tile build: walkable triangles plus the blocking geometry (CITY-TRAFFIC-R008.1). */
export interface NavTileInput {
  readonly chunkId: ChunkId
  readonly tx: number
  readonly tz: number
  /** Walkable surface as flat x, y, z triples. */
  readonly positions: Float32Array
  /** Walkable surface triangles as vertex indices. */
  readonly indices: Uint32Array
  /** Building boxes and props: they keep walkers one agent radius clear. */
  readonly blockers: readonly NavBox[]
  readonly doors: readonly NavDoor[]
  /** Crossings at controlled junctions: polygons inside get the `crossing` area. */
  readonly crossings?: readonly NavRect[]
}

/** One built tile. `data` crosses to the simulation worker in the transfer list. */
export interface NavTile {
  readonly chunkId: ChunkId
  readonly tx: number
  readonly tz: number
  readonly data: Uint8Array
  readonly polyCount: number
  readonly sha256: string
  /** Carried from the input so the nav world can mark the `crossing` area when it adds the tile. */
  readonly crossings?: readonly NavRect[]
}

/** Why a tile build failed (CITY-TRAFFIC-R008.8). */
export type NavTileFailureReason = 'build' | 'polys' | 'budget'

/** The refusal value of a failed tile build. */
export interface NavTileFailure {
  readonly code: 'NAV_TILE_FAILED'
  readonly chunkId: ChunkId
  readonly reason: NavTileFailureReason
}

/** The typed refusal when a route has no path. */
export interface NavNoRoute {
  readonly code: 'NO_ROUTE'
}

/** The typed refusal of a route or trip when `recast` did not start (CITY-ARCH-R020.5). */
export interface NavUnavailable {
  readonly code: 'NAV_UNAVAILABLE'
}

/** The chunk of a site-frame position: tile `(tx, tz)` is `floor(x / 256 m)` (CITY-TRAFFIC-R008.1). */
export const tileOf = (x: number, z: number, config: NavConfig = NAV_CONFIG): readonly [number, number] => [
  Math.floor(x / config.tile.tileSizeM),
  Math.floor(z / config.tile.tileSizeM),
]

/** Our id of the chunk at tile `(tx, tz)`. */
export const chunkIdOf = (tx: number, tz: number): ChunkId => `${tx}_${tz}`

/** Thrown when `recast` did not start (CITY-ARCH-R020.5): nothing substitutes for it. */
export class NavUnavailableError extends Error {
  readonly code = 'NAV_UNAVAILABLE'
  constructor() {
    super('NAV_UNAVAILABLE')
    this.name = 'NavUnavailableError'
  }
}

/** Thrown by `buildNavTile` when a build fails; `buildNavmesh` turns it into a `NavTileFailure`. */
export class NavTileFailedError extends Error {
  readonly code = 'NAV_TILE_FAILED'
  readonly reason: NavTileFailureReason
  constructor(reason: NavTileFailureReason, message?: string) {
    super(`NAV_TILE_FAILED: ${reason}${message ? ` (${message})` : ''}`)
    this.reason = reason
    this.name = 'NavTileFailedError'
  }
}

/** Polygon area ids. `walk` is the Recast ground area. */
export const NAV_AREA = Object.freeze({ walk: 0, crossing: 1, avoid: 2 })

const deepFreeze = <T extends object>(value: T): T => {
  for (const inner of Object.values(value)) if (inner && typeof inner === 'object') deepFreeze(inner)
  return Object.freeze(value)
}

/** The navigation configuration. Every Recast and Detour knob lives here (CITY-TRAFFIC-R008.7). */
export interface NavConfig {
  readonly tile: {
    readonly cellSize: number
    readonly cellHeight: number
    readonly tileSizeM: number
    readonly walkableSlopeDeg: number
    readonly walkableHeightM: number
    readonly walkableClimbM: number
    readonly walkableRadiusM: number
    readonly borderCells: number
    readonly maxEdgeLenM: number
    readonly simplificationErrorCells: number
    readonly minRegionAreaCells: number
    readonly mergeRegionAreaCells: number
    readonly vertsPerPoly: number
    readonly detailSampleDistCells: number
    readonly detailErrorCells: number
  }
  readonly world: { readonly maxTiles: number; readonly maxPolysPerTile: number }
  readonly crowd: {
    readonly radiusM: number
    readonly heightM: number
    readonly maxSpeed: number
    readonly maxAcceleration: number
    readonly collisionQueryRangeM: number
    readonly pathOptimizationRangeM: number
    readonly separationWeight: number
    readonly avoidanceHorizonS: number
    readonly maxNeighbours: number
    readonly flags: {
      readonly anticipateTurns: boolean
      readonly obstacleAvoidance: boolean
      readonly separation: boolean
      readonly optimizeVisibility: boolean
      readonly optimizeTopology: boolean
    }
  }
  readonly areas: { readonly walkCost: number; readonly crossingCost: number }
}

// spec: CITY-TRAFFIC-R008.7
export const NAV_CONFIG: NavConfig = deepFreeze({
  tile: {
    cellSize: 0.32,
    cellHeight: 0.05,
    tileSizeM: 256,
    walkableSlopeDeg: 40,
    walkableHeightM: 1.8,
    walkableClimbM: 0.35,
    walkableRadiusM: 0.3,
    borderCells: 4,
    maxEdgeLenM: 12,
    simplificationErrorCells: 1.3,
    minRegionAreaCells: 8,
    mergeRegionAreaCells: 20,
    vertsPerPoly: 6,
    detailSampleDistCells: 6,
    detailErrorCells: 1,
  },
  world: { maxTiles: 64, maxPolysPerTile: 65536 },
  crowd: {
    radiusM: 0.3,
    heightM: 1.8,
    maxSpeed: 1.4,
    maxAcceleration: 4,
    collisionQueryRangeM: 3,
    pathOptimizationRangeM: 30,
    separationWeight: 2,
    avoidanceHorizonS: 2,
    maxNeighbours: 6,
    flags: { anticipateTurns: true, obstacleAvoidance: true, separation: true, optimizeVisibility: true, optimizeTopology: true },
  },
  areas: { walkCost: 1, crossingCost: 1.5 },
})

/** The upstream-budget numbers a nav world and a crowd read from the selected profile (CITY-PERF-R014.1). */
export interface NavLimits {
  readonly crowdAgents: number
  readonly navTileBuildMs: number
}

/** The `laptop` numbers of CITY-PERF-R014.1, used until the profile table is wired in. */
export const NAV_LIMITS_LAPTOP: NavLimits = Object.freeze({ crowdAgents: 2000, navTileBuildMs: 250 })

/** The build algorithm revision: bump it when the tile build code changes the output for one input. */
export const NAV_BUILD_REVISION = 1

/**
 * The recipe version of a configuration: a hash of its numbers plus the build revision. A change to
 * `NAV_CONFIG` changes it, so cached tiles rebuild (CITY-TRAFFIC-R008.7).
 */
export const navRecipeVersion = (config: NavConfig = NAV_CONFIG): string =>
  sha256Text(`${NAV_BUILD_REVISION}:${JSON.stringify(config)}`).slice(0, 16)

/** The walk cost of a pedestrian: speed in metres per second. */
export const WALK_SPEED = 1.4
