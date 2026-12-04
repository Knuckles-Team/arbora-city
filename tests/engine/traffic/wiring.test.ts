/**
 * @file wiring.test.ts
 * @description CITY-TRAFFIC-R008.5: schedules plan trips and crowds walk them.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import * as crowdModule from '../../../src/engine/core/crowd'
import { bindCrowd } from '../../../src/engine/core/crowd'
import { createHierRouter, hierRoute } from '../../../src/engine/core/hierRoute'
import { buildNavmesh, installTile, isNavTileFailure } from '../../../src/engine/core/navmesh'
import { addCitizen, createPedestrians, sendScheduleEvent, stepPedestrians } from '../../../src/engine/core/pedestrians'
import { createNavWorld, type NavWorld } from '../../../src/engine/nav/recast/navWorld'
import { chunk } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const worlds: NavWorld[] = []
afterEach(() => {
  bindCrowd(null)
  hierRoute.bind(null)
  vi.restoreAllMocks()
  while (worlds.length) worlds.pop()!.dispose()
})

describe('schedule to trip to crowd', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-TRAFFIC-R008.5
  it('schedule_to_trip_to_crowd', () => {
    const world = createNavWorld()
    worlds.push(world)
    const built = buildNavmesh(chunk(0, 0), { cache: null, limits: { crowdAgents: 2000, navTileBuildMs: 1e9 } })
    if (isNavTileFailure(built)) throw new Error('chunk failed')
    installTile(world, built)
    hierRoute.bind(createHierRouter(world, { nodes: [] }))
    bindCrowd(world)

    const find = vi.spyOn(hierRoute, 'find')
    const sim = createPedestrians(8)
    addCitizen(sim, 7, [20, 0, 20], { bound: true })
    // One Depart produces one trip.
    const trip = sendScheduleEvent(sim, 7, 'Depart', 0, [80, 0, 60])
    expect(trip && 'legs' in trip).toBe(true)
    expect(find).toHaveBeenCalledTimes(1)
    expect(sim.tripsPlanned).toBe(1)
    expect(sim.citizens.get(7)!.machine.state).toBe('Commuting')
    expect(trip && 'legs' in trip && trip.legs.map((l) => l.mode)).toEqual(['walk'])

    // Its walking leg moves through stepCrowd: Detour moves the agent, and the citizen arrives.
    let avoided = 0
    for (let tick = 0; tick < 20 * 90 && sim.citizens.get(7)!.trip; tick++) {
      const r = stepPedestrians(sim, tick / 20)
      if ('avoided' in r) avoided += r.avoided
    }
    expect(avoided).toBeGreaterThan(0)
    expect(sim.citizens.get(7)!.machine.state).toBe('Working')
    const [x, , z] = sim.citizens.get(7)!.position
    expect(Math.abs(x - 80) + Math.abs(z - 60)).toBeLessThan(1.5)
    expect(sim.agents.count).toBe(0)
    // The Detour crowd drops the finished walker at the next tick.
    stepPedestrians(sim, 100)
    expect(crowdModule.boundCrowd()!.count()).toBe(0)

    // A refused trip leaves the citizen in its state.
    hierRoute.bind(null)
    addCitizen(sim, 8, [20, 0, 20])
    expect(sendScheduleEvent(sim, 8, 'Depart', 0, [80, 0, 60])).toEqual({ code: 'NAV_UNAVAILABLE' })
    expect(sim.citizens.get(8)!.machine.state).toBe('Home')
    expect(sim.refusals).toEqual([{ citizen: 8, code: 'NAV_UNAVAILABLE' }])
  }, 120_000)
})
