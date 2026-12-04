/**
 * @file navWorld.ts
 * @description The simulation worker's Detour world: one `NavMesh` holding one tile per loaded chunk
 * (CITY-TRAFFIC-R008.1, R008.8). Tiles arrive as bytes, `addTile` adds them at a tick boundary and a
 * chunk unload calls `removeTile`. The upstream handle never leaves this folder: callers hold a
 * `NavWorld`, our own interface.
 */
import {
  NavMesh,
  NavMeshParams,
  NavMeshQuery,
  QueryFilter,
  UnsignedCharArray,
  statusFailed,
  type DetourMeshTile,
} from 'recast-navigation'
import { KernelUnavailableError, loadUpstream } from '../../arch/wasm'
import {
  NAV_AREA,
  NAV_CONFIG,
  NAV_LIMITS_LAPTOP,
  NavUnavailableError,
  type ChunkId,
  type NavConfig,
  type NavLimits,
  type NavPolyId,
  type NavRect,
  type NavTile,
  type NavTileFailureReason,
  type NavVec3,
} from '../types'

/** What the world knows about a chunk. `failed` is a chunk whose tile build failed and that has no tile. */
export type NavChunkState = 'tiled' | 'failed' | 'none'

/** The world as game code sees it: methods over our own types only. */
export interface NavWorld {
  readonly config: NavConfig
  readonly limits: NavLimits
  /** Add (or replace) the tile of a chunk. Returns false when Detour refuses it; the old tile then stays. */
  addTile(tile: NavTile): boolean
  /** Remove the tile of a chunk (a chunk unload). Returns false when the chunk had none. */
  removeTile(chunkId: ChunkId): boolean
  hasTile(chunkId: ChunkId): boolean
  chunkState(chunkId: ChunkId): NavChunkState
  /** Record that a chunk's build failed; with no tile the chunk stays unwalkable (R008.8). */
  markFailed(chunkId: ChunkId, reason: NavTileFailureReason): void
  /** The number of failed builds seen, for the performance HUD. */
  readonly failedTiles: number
  tileChunks(): ChunkId[]
  /** The door ids that have an off-mesh connection in the chunk's tile. */
  doorIds(chunkId: ChunkId): number[]
  /** Polygons of any loaded tile within a box around a point. */
  polysNear(point: NavVec3, radius: number): NavPolyId[]
  /** The polygons of a chunk's tile as flat x, z pairs per vertex, one array per polygon. */
  polygons(chunkId: ChunkId): Float32Array[]
  /** The polygon area of one polygon. */
  areaOf(poly: NavPolyId): number
  /** The nearest point on the mesh within `halfExtent` metres of a point, or null. */
  snap(point: NavVec3, halfExtent?: number): NavVec3 | null
  /** Free every upstream object of the world. */
  dispose(): void
}

/** The upstream objects of one world, for `query.ts` and `crowd.ts` only. */
export interface NavWorldInternals {
  readonly navMesh: NavMesh
  readonly query: NavMeshQuery
  readonly filter: () => QueryFilter
}

const internals = new WeakMap<NavWorld, NavWorldInternals>()

/** The upstream objects behind a world. Only the adapters in this folder call it. */
export const worldInternals = (world: NavWorld): NavWorldInternals => {
  const found = internals.get(world)
  if (!found) throw new Error('not a nav world')
  return found
}

interface Held {
  readonly tx: number
  readonly tz: number
  readonly ref: number
  readonly data: UnsignedCharArray
  readonly sha256: string
}

/** The walking filter: every area cost of `R008.7`, with `avoid` priced by the caller. */
export const makeFilter = (config: NavConfig, avoidCost = 1): QueryFilter => {
  const filter = new QueryFilter()
  filter.includeFlags = 1
  filter.excludeFlags = 0
  filter.setAreaCost(NAV_AREA.walk, config.areas.walkCost)
  filter.setAreaCost(NAV_AREA.crossing, config.areas.crossingCost)
  filter.setAreaCost(NAV_AREA.avoid, avoidCost)
  return filter
}

const tileCentroids = (navMesh: NavMesh, tile: DetourMeshTile): Array<{ poly: number; x: number; z: number }> => {
  const header = tile.header()
  const out: Array<{ poly: number; x: number; z: number }> = []
  if (!header) return out
  const base = navMesh.getPolyRefBase(tile)
  for (let p = 0; p < header.polyCount(); p++) {
    const poly = tile.polys(p)
    if (poly.getType() !== 0) continue
    let x = 0
    let z = 0
    const n = poly.vertCount()
    for (let v = 0; v < n; v++) {
      const vi = poly.verts(v) * 3
      x += tile.verts(vi)
      z += tile.verts(vi + 2)
    }
    out.push({ poly: base | p, x: x / n, z: z / n })
  }
  return out
}

const inRect = (r: NavRect, x: number, z: number): boolean => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ

/**
 * Create the world over a started `recast`. Throws `NavUnavailableError` without it.
 * @spec CITY-TRAFFIC-R008.1
 */
// spec: CITY-TRAFFIC-R008.1
export function createNavWorld(options: { config?: NavConfig; limits?: NavLimits } = {}): NavWorld {
  const config = options.config ?? NAV_CONFIG
  const limits = options.limits ?? NAV_LIMITS_LAPTOP
  const navMesh = new NavMesh()
  const size = config.tile.tileSizeM
  const ok = navMesh.initTiled(
    NavMeshParams.create({
      orig: { x: 0, y: 0, z: 0 },
      tileWidth: size,
      tileHeight: size,
      maxTiles: config.world.maxTiles,
      maxPolys: config.world.maxPolysPerTile,
    }),
  )
  if (!ok) {
    navMesh.destroy()
    throw new NavUnavailableError()
  }
  const query = new NavMeshQuery(navMesh, { maxNodes: 4096 })
  const held = new Map<ChunkId, Held>()
  const failed = new Set<ChunkId>()
  let failedCount = 0

  const drop = (chunkId: ChunkId): boolean => {
    const h = held.get(chunkId)
    if (!h) return false
    navMesh.removeTile(h.ref)
    h.data.destroy()
    held.delete(chunkId)
    return true
  }

  const world: NavWorld = {
    config,
    limits,
    addTile(tile) {
      const data = new UnsignedCharArray()
      data.copy(tile.data)
      const previous = held.get(tile.chunkId)
      // The new bytes go in first when the grid cell is free; a replacement removes the old tile first.
      const existing = navMesh.getTileRefAt(tile.tx, tile.tz, 0)
      const previousBytes = previous?.data.toTypedArray()
      if (previous) drop(tile.chunkId)
      else if (existing) navMesh.removeTile(existing)
      const result = navMesh.addTile(data, 0, 0)
      if (statusFailed(result.status)) {
        data.destroy()
        if (previous && previousBytes) {
          // Put the old tile back so the chunk keeps it (R008.8).
          const back = new UnsignedCharArray()
          back.copy(previousBytes)
          const again = navMesh.addTile(back, 0, 0)
          if (!statusFailed(again.status)) held.set(tile.chunkId, { ...previous, ref: again.tileRef, data: back })
          else back.destroy()
        }
        return false
      }
      held.set(tile.chunkId, { tx: tile.tx, tz: tile.tz, ref: result.tileRef, data, sha256: tile.sha256 })
      failed.delete(tile.chunkId)
      if (tile.crossings?.length) {
        const meshTile = navMesh.getTileByRef(result.tileRef)
        if (meshTile) {
          for (const c of tileCentroids(navMesh, meshTile)) {
            if (tile.crossings.some((r) => inRect(r, c.x, c.z))) navMesh.setPolyArea(c.poly, NAV_AREA.crossing)
          }
        }
      }
      return true
    },
    removeTile(chunkId) {
      return drop(chunkId)
    },
    hasTile: (chunkId) => held.has(chunkId),
    chunkState: (chunkId) => (held.has(chunkId) ? 'tiled' : failed.has(chunkId) ? 'failed' : 'none'),
    markFailed(chunkId) {
      failedCount++
      if (!held.has(chunkId)) failed.add(chunkId)
    },
    get failedTiles() {
      return failedCount
    },
    tileChunks: () => [...held.keys()].sort(),
    doorIds(chunkId) {
      const h = held.get(chunkId)
      const tile = h && navMesh.getTileByRef(h.ref)
      const header = tile && tile.header()
      if (!tile || !header) return []
      const ids: number[] = []
      for (let i = 0; i < header.offMeshConCount(); i++) ids.push(tile.offMeshCons(i).userId())
      return ids.sort((a, b) => a - b)
    },
    polygons(chunkId) {
      const h = held.get(chunkId)
      const tile = h && navMesh.getTileByRef(h.ref)
      const header = tile && tile.header()
      if (!tile || !header) return []
      const out: Float32Array[] = []
      for (let p = 0; p < header.polyCount(); p++) {
        const poly = tile.polys(p)
        if (poly.getType() !== 0) continue
        const n = poly.vertCount()
        const flat = new Float32Array(n * 2)
        for (let v = 0; v < n; v++) {
          const vi = poly.verts(v) * 3
          flat[v * 2] = tile.verts(vi)
          flat[v * 2 + 1] = tile.verts(vi + 2)
        }
        out.push(flat)
      }
      return out
    },
    polysNear(point, radius) {
      const r = query.queryPolygons({ x: point[0], y: point[1], z: point[2] }, { x: radius, y: radius * 4, z: radius }, { maxPolys: 512 })
      return r.success ? [...r.polyRefs].sort((a, b) => a - b) : []
    },
    areaOf(poly) {
      return navMesh.getPolyArea(poly).area
    },
    snap(point, halfExtent = 2) {
      const r = query.findNearestPoly({ x: point[0], y: point[1], z: point[2] }, { halfExtents: { x: halfExtent, y: halfExtent, z: halfExtent } })
      return r.success && r.nearestRef ? [r.nearestPoint.x, r.nearestPoint.y, r.nearestPoint.z] : null
    },
    dispose() {
      for (const id of [...held.keys()]) drop(id)
      navMesh.destroy()
      internals.delete(world)
    },
  }
  internals.set(world, { navMesh, query, filter: () => makeFilter(config) })
  return world
}

/**
 * Start `recast` through the one loader, then create the world. A refused module refuses
 * `NAV_UNAVAILABLE` and nothing substitutes for it (CITY-ARCH-R020.5).
 */
export async function openNavWorld(options: { config?: NavConfig; limits?: NavLimits } = {}): Promise<NavWorld> {
  try {
    await loadUpstream('recast')
  } catch (error) {
    if (error instanceof KernelUnavailableError) throw new NavUnavailableError()
    throw error
  }
  return createNavWorld(options)
}
