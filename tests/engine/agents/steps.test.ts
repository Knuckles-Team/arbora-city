/**
 * @file steps.test.ts
 * @description CITY-AGENTS-R009: an inhabitant's trips reuse the one router (`planTrip` -> `hierRoute.find`).
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { planInhabitantTrip } from '../../../src/engine/agents/steps'
import { createHierRouter, hierRoute, portalBetween, type HierNodeInput } from '../../../src/engine/core/hierRoute'
import { buildNavmesh, installTile, isNavTileFailure } from '../../../src/engine/core/navmesh'
import { linksOfLines } from '../../../src/engine/core/transit'
import { createNavWorld, type NavWorld } from '../../../src/engine/nav/recast/navWorld'
import { chunk, ring } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const worlds: NavWorld[] = []
afterEach(() => {
  hierRoute.bind(null)
  vi.restoreAllMocks()
  while (worlds.length) worlds.pop()!.dispose()
})

describe('inhabitant trips', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-AGENTS-R009
  it('trips_use_plan_trip_and_unreachable_adds_feed_line', () => {
    const world = createNavWorld()
    worlds.push(world)
    const built = buildNavmesh(chunk(0, 0, ring(100, 200)), { cache: null, limits: { crowdAgents: 2000, navTileBuildMs: 1e9 } })
    if (isNavTileFailure(built)) throw new Error('chunk failed')
    installTile(world, built)
    // Two equal bus routes from chunk 0 to chunk 3: via stop 1 or via stop 2 at the same place.
    const nodes: HierNodeInput[] = [
      ...Array.from({ length: 3 }, (_, i) => portalBetween(100 + i, [i, 0], [i + 1, 0])),
      { id: 1, kind: 'stop', pos: [30, 0, 128] },
      { id: 2, kind: 'stop', pos: [30, 0, 128] },
      { id: 3, kind: 'stop', pos: [800, 0, 128] },
    ]
    const links = linksOfLines(
      [
        { id: 'bus:a', mode: 'bus', stops: [1, 3], headwayS: 120 },
        { id: 'bus:b', mode: 'bus', stops: [2, 3], headwayS: 120 },
      ],
      nodes,
    )
    hierRoute.bind(createHierRouter(world, { nodes, links }))
    const feed: string[] = []
    const find = vi.spyOn(hierRoute, 'find')
    const who = { id: 1, name: 'Ada', position: [20, 0, 128] as const }
    const there = { label: 'the depot door', position: [810, 0, 128] as const }

    // The same trip twice gives the same node list, with the tie going to the lower node id; each move is one router call.
    const a = planInhabitantTrip(who, there, 0, (l) => feed.push(l))
    const b = planInhabitantTrip(who, there, 0, (l) => feed.push(l))
    expect(a && b).toBeTruthy()
    expect(a!.nodes).toEqual(b!.nodes)
    expect(a!.nodes).toContain(1)
    expect(a!.nodes).not.toContain(2)
    expect(find).toHaveBeenCalledTimes(2)
    expect(feed).toEqual([])

    // An unreachable door leaves the citizen in place with one feed line naming the missing link.
    const sealed = { label: 'the sealed door', position: [100, 0, 200] as const }
    expect(planInhabitantTrip(who, sealed, 0, (l) => feed.push(l))).toBeNull()
    expect(who.position).toEqual([20, 0, 128])
    expect(feed).toEqual(['Ada cannot reach the sealed door: no walkable approach inside chunk 0,0'])
  }, 120_000)
})
