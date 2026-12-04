/**
 * @file transit.test.ts
 * @description CITY-TRAFFIC-R007: `planTrip` returns the fastest multimodal trip or `NO_ROUTE`.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { createHierRouter, hierRoute, portalBetween, type HierNodeInput } from '../../../src/engine/core/hierRoute'
import { buildNavmesh, installTile, isNavTileFailure } from '../../../src/engine/core/navmesh'
import { linksOfLines, planTrip, type Trip } from '../../../src/engine/core/transit'
import { createNavWorld, type NavWorld } from '../../../src/engine/nav/recast/navWorld'
import { chunk, quads } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const worlds: NavWorld[] = []
afterEach(() => {
  hierRoute.bind(null)
  while (worlds.length) worlds.pop()!.dispose()
})

/** Portals between chunks 0 to 6 in a row, all on z = 128. */
const portals = (): HierNodeInput[] => Array.from({ length: 6 }, (_, i) => portalBetween(100 + i, [i, 0], [i + 1, 0]))

describe('trip planning', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-TRAFFIC-R007
  it('fastest_multimodal_trip_or_no_route', () => {
    const world = createNavWorld()
    worlds.push(world)
    const stops: HierNodeInput[] = [
      { id: 1, kind: 'stop', pos: [30, 0, 128] },
      { id: 2, kind: 'stop', pos: [840, 0, 128] },
      { id: 3, kind: 'stop', pos: [1690, 0, 128] },
    ]
    const nodes = [...portals(), ...stops]
    const links = linksOfLines(
      [
        { id: 'bus:1', mode: 'bus', stops: [1, 2], headwayS: 120 },
        { id: 'bus:2', mode: 'bus', stops: [2, 3], headwayS: 120 },
      ],
      nodes,
    )
    hierRoute.bind(createHierRouter(world, { nodes, links }))
    const start: [number, number, number] = [20, 0, 128]
    const goal: [number, number, number] = [1700, 0, 128]

    // The walk-only path takes 1200 s.
    const walking = planTrip(start, goal, 0, { modes: ['walk'] }) as Trip
    expect(walking.arrive).toBeCloseTo(1200, 3)
    expect(walking.legs.map((l) => l.mode)).toEqual(['walk'])

    // The bus trip is faster and carries its transfer: 120 s plus half the 120 s headway of the second line.
    const trip = planTrip(start, goal, 0) as Trip
    expect(trip.legs.map((l) => l.mode)).toEqual(['walk', 'bus', 'bus', 'walk'])
    expect(trip.legs.map((l) => l.line)).toEqual([undefined, 'bus:1', 'bus:2', undefined])
    expect(trip.arrive).toBeLessThan(600)
    expect(trip.legs[2].depart - trip.legs[1].arrive).toBeCloseTo(120 + 60, 6)
    expect(trip.legs[1].depart - trip.legs[0].arrive).toBeCloseTo(60, 6)
    expect(trip.nodes).toContain(2)
    expect(trip.scenery).toBe(false)
    expect((planTrip(start, goal, 0, { hasEvent: false }) as Trip).scenery).toBe(true)

    // A disconnected island returns NO_ROUTE.
    const built = buildNavmesh({ ...chunk(5, 0), ...quads([[1278, -2, 1340, 258], [1450, 50, 1500, 150]]) }, { cache: null })
    if (isNavTileFailure(built)) throw new Error('island chunk failed')
    installTile(world, built)
    hierRoute.bind(createHierRouter(world, { nodes, links }))
    expect(planTrip(start, [1470, 0, 100], 0)).toEqual({ code: 'NO_ROUTE' })
    expect(planTrip(start, goal, 0, { modes: ['bus'] })).toEqual({ code: 'NO_ROUTE' })
  }, 120_000)

  it('refuses_nav_unavailable_without_a_router', () => {
    expect(planTrip([0, 0, 0], [5, 0, 5], 0)).toEqual({ code: 'NAV_UNAVAILABLE' })
  })
})
