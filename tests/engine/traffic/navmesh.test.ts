/**
 * @file navmesh.test.ts
 * @description CITY-TRAFFIC-R008.1 (a Recast navmesh tile per chunk) and CITY-TRAFFIC-R008.8 (a failed
 * tile leaves its chunk unwalkable and routes refuse), through `buildNavmesh` -> `installTile` ->
 * the nav world, and `hierRoute.find` for the route refusal.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { buildNavmesh, installTile, isNavTileFailure, resetNavBudgetForTests } from '../../../src/engine/core/navmesh'
import { createHierRouter, hierRoute, portalBetween } from '../../../src/engine/core/hierRoute'
import { reasonOfGeneratorError } from '../../../src/engine/nav/recast/tiles'
import { createNavWorld, type NavWorld } from '../../../src/engine/nav/recast/navWorld'
import { findPath } from '../../../src/engine/nav/recast/query'
import { NAV_CONFIG, chunkIdOf, type NavBox, type NavTile, type NavVec3 } from '../../../src/engine/nav/types'
import { chunk, quads, richChunk } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const worlds: NavWorld[] = []
const fresh = (): NavWorld => {
  const world = createNavWorld()
  worlds.push(world)
  return world
}
afterEach(() => {
  hierRoute.bind(null)
  while (worlds.length) worlds.pop()!.dispose()
  resetNavBudgetForTests()
})

const tileOf = (input: Parameters<typeof buildNavmesh>[0]): NavTile => {
  const result = buildNavmesh(input, { cache: null })
  if (isNavTileFailure(result)) throw new Error(`tile failed: ${result.reason}`)
  return result
}

/** Distance from a point to a convex polygon given as flat x, z pairs; 0 inside. */
const distToPolygon = (px: number, pz: number, poly: Float32Array): number => {
  const n = poly.length / 2
  let inside = true
  let best = Infinity
  for (let i = 0; i < n; i++) {
    const ax = poly[i * 2]
    const az = poly[i * 2 + 1]
    const bx = poly[((i + 1) % n) * 2]
    const bz = poly[((i + 1) % n) * 2 + 1]
    const cross = (bx - ax) * (pz - az) - (bz - az) * (px - ax)
    if (cross < 0) inside = false
    const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1)))
    best = Math.min(best, Math.hypot(px - (ax + t * (bx - ax)), pz - (az + t * (bz - az))))
  }
  return inside ? 0 : best
}

/** Distance from a polygon to a box footprint, sampled along the box outline and the polygon vertices. */
const distPolygonToBox = (poly: Float32Array, box: NavBox): number => {
  let best = Infinity
  const [x0, , z0] = box.min
  const [x1, , z1] = box.max
  for (let x = x0; x <= x1 + 1e-6; x += 0.05) {
    best = Math.min(best, distToPolygon(x, z0, poly), distToPolygon(x, z1, poly))
  }
  for (let z = z0; z <= z1 + 1e-6; z += 0.05) {
    best = Math.min(best, distToPolygon(x0, z, poly), distToPolygon(x1, z, poly))
  }
  for (let i = 0; i < poly.length; i += 2) {
    const dx = Math.max(x0 - poly[i], 0, poly[i] - x1)
    const dz = Math.max(z0 - poly[i + 1], 0, poly[i + 1] - z1)
    best = Math.min(best, Math.hypot(dx, dz))
  }
  return best
}

describe('the navmesh tile of a chunk', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-TRAFFIC-R008.1
  it('walkable_minus_obstacles_with_portals', () => {
    const world = fresh()
    const a = richChunk(0, 0)
    const b = richChunk(1, 0)
    const tileA = tileOf(a)
    const tileB = tileOf(b)
    expect(installTile(world, tileA)).toBe('added')
    expect(installTile(world, tileB)).toBe('added')
    expect(world.tileChunks()).toEqual([chunkIdOf(0, 0), chunkIdOf(1, 0)])

    // No polygon lies within 0.3 m of a building box or prop.
    for (const [input, id] of [[a, chunkIdOf(0, 0)], [b, chunkIdOf(1, 0)]] as const) {
      const polys = world.polygons(id)
      // The header count includes the off-mesh connection of each door.
      expect(polys.length + input.doors.length).toBe(id === chunkIdOf(0, 0) ? tileA.polyCount : tileB.polyCount)
      for (const box of input.blockers) {
        for (const poly of polys) expect(distPolygonToBox(poly, box)).toBeGreaterThanOrEqual(NAV_CONFIG.tile.walkableRadiusM - 1e-3)
      }
    }

    // A path crosses the shared edge of two neighbouring tiles, and every point lies on the mesh.
    const start: NavVec3 = [200, 0, 5]
    const goal: NavVec3 = [330, 0, 5]
    const path = findPath(world, start, goal)
    expect(path).not.toBeNull()
    const xs = Array.from({ length: path!.length / 3 }, (_, i) => path![i * 3])
    expect(Math.min(...xs)).toBeLessThan(256)
    expect(Math.max(...xs)).toBeGreaterThan(256)
    for (let i = 0; i < path!.length; i += 3) {
      const snapped = world.snap([path![i], path![i + 1], path![i + 2]], 0.2)
      expect(snapped).not.toBeNull()
      expect(Math.hypot(snapped![0] - path![i], snapped![2] - path![i + 2])).toBeLessThan(0.05)
    }

    // Each door has one off-mesh connection whose user id is the door id.
    expect(world.doorIds(chunkIdOf(0, 0))).toEqual(a.doors.map((d) => d.id).sort((x, y) => x - y))
    expect(world.doorIds(chunkIdOf(1, 0))).toEqual(b.doors.map((d) => d.id).sort((x, y) => x - y))

    // Two builds of one chunk give one sha256.
    expect(tileOf(a).sha256).toBe(tileA.sha256)
    expect(tileA.sha256).toMatch(/^[0-9a-f]{64}$/)
  }, 120_000)

  // spec: CITY-TRAFFIC-R008.8
  it('failed_tile_keeps_old_tile_and_routes_refuse', () => {
    const world = fresh()
    const pad: NavBox[] = []
    const good = tileOf(chunk(0, 0, pad))
    installTile(world, good)
    const router = createHierRouter(world, { nodes: [portalBetween(1, [0, 0], [1, 0])] })
    hierRoute.bind(router)

    // A Recast polygon-mesh failure maps to `polys`, other generator failures to `build`.
    expect(reasonOfGeneratorError('Failed to triangulate contours')).toBe('polys')
    expect(reasonOfGeneratorError('Could not rasterize triangles')).toBe('build')

    // A build over the polygon limit refuses with reason `polys`; the old tile stays.
    const limit = { ...NAV_CONFIG, world: { ...NAV_CONFIG.world, maxPolysPerTile: 8 } }
    const crowded = richChunk(0, 0)
    const over = buildNavmesh(crowded, { config: limit, cache: null })
    expect(over).toEqual({ code: 'NAV_TILE_FAILED', chunkId: chunkIdOf(0, 0), reason: 'polys' })
    expect(installTile(world, over)).toBe('kept-old')
    expect(world.hasTile(chunkIdOf(0, 0))).toBe(true)
    expect(world.chunkState(chunkIdOf(0, 0))).toBe('tiled')
    expect(findPath(world, [5, 0, 5], [100, 0, 100])).not.toBeNull()

    // A fresh chunk whose build throws adds no tile, and a route into it refuses NO_ROUTE.
    const empty = { ...chunk(1, 0), positions: new Float32Array(0), indices: new Uint32Array(0) }
    const failed = buildNavmesh(empty, { cache: null })
    expect(failed).toEqual({ code: 'NAV_TILE_FAILED', chunkId: chunkIdOf(1, 0), reason: 'build' })
    expect(installTile(world, failed)).toBe('unwalkable')
    expect(world.hasTile(chunkIdOf(1, 0))).toBe(false)
    expect(world.chunkState(chunkIdOf(1, 0))).toBe('failed')
    expect(world.failedTiles).toBe(2)
    expect(hierRoute.find([20, 0, 20], [300, 0, 100], ['walk'])).toEqual({ code: 'NO_ROUTE' })

    // Four over-budget builds in a row fail with reason `budget`.
    let clock = 0
    const slow = { now: () => (clock += 1000), cache: null, limits: { crowdAgents: 2000, navTileBuildMs: 250 } } as const
    const graded = Array.from({ length: 4 }, () => buildNavmesh(chunk(0, 1), slow))
    expect(graded.slice(0, 3).every((r) => !isNavTileFailure(r))).toBe(true)
    expect(graded[3]).toEqual({ code: 'NAV_TILE_FAILED', chunkId: chunkIdOf(0, 1), reason: 'budget' })
  }, 120_000)

  it('a_worked_two_chunk_world_routes_through_the_tiles', () => {
    const world = fresh()
    installTile(world, tileOf(chunk(0, 0)))
    installTile(world, tileOf({ ...chunk(1, 0), ...quads([[254, -2, 514, 258]]) }))
    expect(findPath(world, [10, 0, 10], [500, 0, 200])).not.toBeNull()
  }, 120_000)
})
