/**
 * @file crowd.test.ts
 * @description CITY-TRAFFIC-R008.3: crowds avoid each other through the Detour crowd, capped per profile.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { CROWD_DT, addCrowdAgent, bindCrowd, createCrowdAgents, setCrowdTarget, stepCrowd, type CrowdAgents } from '../../../src/engine/core/crowd'
import { buildNavmesh, installTile, isNavTileFailure } from '../../../src/engine/core/navmesh'
import { createNavWorld, type NavWorld } from '../../../src/engine/nav/recast/navWorld'
import { WALK_SPEED } from '../../../src/engine/nav/types'
import { chunk } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const worlds: NavWorld[] = []
afterEach(() => {
  bindCrowd(null)
  while (worlds.length) worlds.pop()!.dispose()
})

const plaza = (limits = { crowdAgents: 2000, navTileBuildMs: 250 }): NavWorld => {
  const world = createNavWorld({ limits })
  worlds.push(world)
  const built = buildNavmesh(chunk(0, 0), { cache: null, limits: { crowdAgents: 2000, navTileBuildMs: 1e9 } })
  if (isNavTileFailure(built)) throw new Error('plaza failed')
  installTile(world, built)
  return world
}

const minPairDistance = (a: CrowdAgents): number => {
  let best = Infinity
  for (let i = 0; i < a.count; i++) {
    for (let j = i + 1; j < a.count; j++) best = Math.min(best, Math.hypot(a.px[i] - a.px[j], a.pz[i] - a.pz[j]))
  }
  return best
}

/** Two streams of `n` agents walking toward each other across the plaza. */
const crossingStreams = (n: number): CrowdAgents => {
  const agents = createCrowdAgents(2 * n)
  for (let i = 0; i < n; i++) {
    const z = 100 + i * 1.0
    const east = addCrowdAgent(agents, 2 * i, 40, 0, z)
    setCrowdTarget(agents, east, 120, 0, z + 0.5)
    const west = addCrowdAgent(agents, 2 * i + 1, 120, 0, z + 0.5)
    setCrowdTarget(agents, west, 40, 0, z)
  }
  return agents
}

describe('the Detour crowd', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-TRAFFIC-R008.3
  it('two_streams_cross_without_overlap', () => {
    const run = (): CrowdAgents => {
      bindCrowd(plaza())
      const agents = crossingStreams(50)
      let closest = Infinity
      for (let tick = 0; tick < 20 * 70; tick++) {
        stepCrowd(agents, CROWD_DT)
        if (tick % 5 === 0) closest = Math.min(closest, minPairDistance(agents))
      }
      expect(closest).toBeGreaterThanOrEqual(0.6)
      bindCrowd(null)
      return agents
    }
    const first = run()
    const second = run()
    // The streams reached the far side.
    expect(first.px[0]).toBeGreaterThan(110)
    expect(first.px[1]).toBeLessThan(50)
    // Two runs give equal positions.
    expect(Array.from(second.px)).toEqual(Array.from(first.px))
    expect(Array.from(second.pz)).toEqual(Array.from(first.pz))

    // Agent 2001 on `laptop` moves without avoidance.
    const laptop = plaza({ crowdAgents: 2000, navTileBuildMs: 250 })
    bindCrowd(laptop)
    const many = createCrowdAgents(2001)
    for (let i = 0; i < 2001; i++) {
      const row = addCrowdAgent(many, i, 10 + (i % 45) * 2, 0, 10 + Math.floor(i / 45) * 2)
      setCrowdTarget(many, row, many.px[row] + 20, 0, many.pz[row])
    }
    const r = stepCrowd(many, CROWD_DT)
    expect(r).toEqual({ avoided: 2000, unavoided: 1 })
    expect(many.px[2000]).toBeCloseTo(10 + (2000 % 45) * 2 + WALK_SPEED * CROWD_DT, 4)
    bindCrowd(null)

    // Agent 501 on `phone` moves without avoidance.
    bindCrowd(plaza({ crowdAgents: 500, navTileBuildMs: 1000 }))
    const phone = createCrowdAgents(501)
    for (let i = 0; i < 501; i++) {
      const row = addCrowdAgent(phone, i, 10 + (i % 25) * 3, 0, 10 + Math.floor(i / 25) * 3)
      setCrowdTarget(phone, row, phone.px[row] + 20, 0, phone.pz[row])
    }
    expect(stepCrowd(phone, CROWD_DT)).toEqual({ avoided: 500, unavoided: 1 })
    expect(phone.px[500]).toBeCloseTo(10 + (500 % 25) * 3 + WALK_SPEED * CROWD_DT, 4)
  }, 300_000)

  it('refuses_nav_unavailable_without_a_crowd', () => {
    bindCrowd(null)
    expect(stepCrowd(createCrowdAgents(1), CROWD_DT)).toEqual({ code: 'NAV_UNAVAILABLE' })
  })
})
