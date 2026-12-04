/**
 * @file hierRoute.test.ts
 * @description CITY-TRAFFIC-R008.2: the top level is searched with A*, each walking leg is refined by
 * Detour, ferries link piers, and a cost hook marks polygons for one query only.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { createHierRouter, hierRoute, portalBetween, type HierRoute } from '../../../src/engine/core/hierRoute'
import { buildNavmesh, installTile, isNavTileFailure } from '../../../src/engine/core/navmesh'
import { createNavWorld, type NavWorld } from '../../../src/engine/nav/recast/navWorld'
import { NavUnavailableError, chunkIdOf, type NavBox, type NavVec3 } from '../../../src/engine/nav/types'
import { chunk, quads, ring } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const worlds: NavWorld[] = []
afterEach(() => {
  hierRoute.bind(null)
  while (worlds.length) worlds.pop()!.dispose()
})

const install = (world: NavWorld, input: ReturnType<typeof chunk>): void => {
  const built = buildNavmesh(input, { cache: null })
  if (isNavTileFailure(built)) throw new Error(`tile failed: ${built.reason}`)
  installTile(world, built)
}

const isRoute = (r: unknown): r is HierRoute => !!r && typeof r === 'object' && 'legs' in r

describe('hierarchical routing', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-TRAFFIC-R008.2
  it('top_level_then_refine_with_ferries', () => {
    const world = createNavWorld()
    worlds.push(world)
    const wall: NavBox[] = ring(100, 160)
    install(world, chunk(0, 0, wall))
    install(world, chunk(1, 0))
    // Chunk 2: the mainland (x 512..600) and an islet (x 700..760) with water between them.
    install(world, { ...chunk(2, 0), ...quads([[510, -2, 600, 258], [700, 50, 760, 150]]) })

    const router = createHierRouter(world, {
      nodes: [
        portalBetween(1, [0, 0], [1, 0]),
        portalBetween(2, [1, 0], [2, 0]),
        { id: 10, kind: 'pier', pos: [590, 0, 100] },
        { id: 11, kind: 'pier', pos: [705, 0, 100] },
      ],
      ferries: [{ a: 10, b: 11 }],
      seed: 42,
    })
    hierRoute.bind(router)

    // A 3-chunk walk crosses 2 portals.
    const walk = hierRoute.find([20, 0, 20], [540, 0, 60], ['walk'])
    expect(isRoute(walk)).toBe(true)
    const legs = (walk as HierRoute).legs
    expect(legs.map((l) => l.mode)).toEqual(['walk', 'walk', 'walk'])
    expect(legs.map((l) => l.toNode)).toEqual([1, 2, -2])
    expect(legs.every((l) => l.refined)).toBe(true)

    // Every refined point lies on a navmesh polygon.
    for (const leg of legs) {
      for (let i = 0; i < leg.points.length; i += 3) {
        const snapped = world.snap([leg.points[i], leg.points[i + 1], leg.points[i + 2]], 0.2)
        expect(snapped).not.toBeNull()
        expect(Math.hypot(snapped![0] - leg.points[i], snapped![2] - leg.points[i + 2])).toBeLessThan(0.05)
      }
    }

    // A route to the islet uses a ferry leg, labelled as scenery, with a seeded headway of 6 to 12 minutes.
    const islet: NavVec3 = [730, 0, 100]
    const ferry = hierRoute.find([20, 0, 20], islet, ['walk', 'ferry'])
    expect(isRoute(ferry)).toBe(true)
    const ferryLegs = (ferry as HierRoute).legs.filter((l) => l.mode === 'ferry')
    expect(ferryLegs).toHaveLength(1)
    expect(ferryLegs[0].scenery).toBe(true)
    expect(ferryLegs[0].waitS * 2).toBeGreaterThanOrEqual(360)
    expect(ferryLegs[0].waitS * 2).toBeLessThanOrEqual(720)
    expect(hierRoute.find([20, 0, 20], islet, ['walk'])).toEqual({ code: 'NO_ROUTE' })

    // A cost hook leaves the polygon areas as they were after the query.
    const before = world.polysNear([256, 0, 128], 30).map((p) => [p, world.areaOf(p)])
    const hooked = hierRoute.find([200, 0, 128], [300, 0, 128], ['walk'], (probe) => ({ polys: probe.polysNear([256, 0, 128], 30), cost: 40 }))
    expect(isRoute(hooked)).toBe(true)
    expect(world.polysNear([256, 0, 128], 30).map((p) => [p, world.areaOf(p)])).toEqual(before)

    // A walled-off goal refuses NO_ROUTE.
    expect(hierRoute.find([20, 0, 20], [100, 0, 160], ['walk'])).toEqual({ code: 'NO_ROUTE' })
  }, 180_000)

  it('an_unbound_router_refuses_nav_unavailable', () => {
    expect(hierRoute.find([0, 0, 0], [1, 0, 1], ['walk'])).toEqual({ code: 'NAV_UNAVAILABLE' })
    expect(new NavUnavailableError().code).toBe('NAV_UNAVAILABLE')
  })

  it('a_chunk_that_is_not_loaded_keeps_the_polyline_until_it_loads', () => {
    const world = createNavWorld()
    worlds.push(world)
    install(world, chunk(0, 0))
    const router = createHierRouter(world, { nodes: [portalBetween(1, [0, 0], [1, 0])] })
    hierRoute.bind(router)
    const before = hierRoute.find([20, 0, 20], [300, 0, 100], ['walk']) as HierRoute
    expect(before.legs.map((l) => l.refined)).toEqual([true, false])
    install(world, chunk(1, 0))
    router.rebuildChunk(chunkIdOf(1, 0))
    const after = hierRoute.find([20, 0, 20], [300, 0, 100], ['walk']) as HierRoute
    expect(after.legs.every((l) => l.refined)).toBe(true)
  }, 120_000)
})
