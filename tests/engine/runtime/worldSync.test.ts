// spec: CITY-RUNTIME-R001.4
/**
 * @file worldSync.test.ts
 * @description CITY-RUNTIME-R001.4: the render interpolates between the two newest
 * snapshots. Two `world` messages 50 ms apart (T-005) carry one moving character,
 * one placement move beyond 12 m, one traffic route and one water vessel; the frames
 * across the tick read the blend of the two newest poses.
 */
import { describe, expect, it, vi } from 'vitest'
import type { TrafficRoute } from '../../../src/engine/core/render3d/traffic'
import { TICK_MS } from '../../../src/engine/runtime/constants'
import type { WorldDelta, WorldScalars } from '../../../src/engine/runtime/worldSync'

const scalars: WorldScalars = {
  day: 1,
  clock: 9 * 3600,
  absGameS: 9 * 3600,
  activity: 'quiet',
  characterTargetCount: 15,
  commercialFootTraffic: 0,
  initialized: true,
  stats: { knowledge: 0, toolCalls: 0, tasksDone: 0, incidents: 0, approvals: 0, dispatches: 0 },
  firstVisit: null,
}

/** One `world` message around the fields both messages under test share. */
const delta = (over: Partial<WorldDelta>): WorldDelta => ({
  type: 'world',
  tick: 1,
  wallTick: 1,
  provenance: 'demo',
  full: false,
  scenarioState: null,
  scalars,
  roadGraphVersion: 0,
  busEvents: [],
  applied: [],
  ...over,
})

/** One character record as the worker sends it: the changed record is JSON keyed by id. */
const character = (id: string, x: number, z: number, facing: number): string =>
  JSON.stringify({ id, kind: 'ai', pos: { x, z }, facing })

/** The shortest signed angle from `a` to `b`, in (-π, π]. */
const angleTo = (a: number, b: number): number => {
  let d = (b - a) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  else if (d < -Math.PI) d += Math.PI * 2
  return d
}

describe('the world mirror', () => {
  // spec: CITY-RUNTIME-R001.4
  it('interpolate_blends_the_two_newest_snapshots', async () => {
    // A fresh module graph, so the mirrored `world` starts empty and holds nothing of another suite.
    vi.resetModules()
    const { createWorldMirror } = await import('../../../src/engine/runtime/worldSync')
    const { world, spawnTestCharacter } = await import('../../../src/engine/core/sim')

    const route: TrafficRoute = {
      points: [],
      distances: [],
      length: 100,
      laneOffset: 0,
      phase: 0,
      speed: 4,
      controls: [],
      motion: { distance: 99, waitingAt: null, waited: 0, passed: null },
    }

    const mirror = createWorldMirror()
    // The first message carries every record: the worker posts it whole after a boot.
    mirror.apply(
      delta({
        full: true,
        characters: {
          order: ['walker', 'hopper'],
          changed: { walker: character('walker', 0, 0, 0), hopper: character('hopper', 0, 0, 0) },
        },
        traffic: { routes: [route] },
        trafficLive: { elapsed: 0, motions: [[99, null, 0, null, 4]] },
        waterStatic: [{ kind: 'yacht', route: [], maxSpeed: 6 }],
        waterLive: [[0, 1, 10, 20, 3, 3]],
      }),
      0,
    )
    // The second message, TICK_MS later: walker moves 4.47 m (a walk, at most TELEPORT_M),
    // hopper moves 20 m (a placement), the route carries past the loop seam (99 -> 1 on a
    // 100 m loop) and the vessel turns from 3 rad to -3 rad, the short way through π.
    mirror.apply(
      delta({
        tick: 2,
        wallTick: 2,
        characters: {
          changed: { walker: character('walker', 2, 4, Math.PI / 2), hopper: character('hopper', 20, 0, Math.PI) },
        },
        trafficLive: { elapsed: 0.05, motions: [[1, null, 0, null, 4]] },
        waterLive: [[0, 1, 10.4, 20.2, -3, 3]],
      }),
      TICK_MS,
    )

    const walker = world.characters.find((c) => c.id === 'walker')!
    const hopper = world.characters.find((c) => c.id === 'hopper')!
    const fleet = world.traffic!
    const vessel = world.waterFleet[0]

    // A frame before the arrival: alpha clamps to 0, the character sits at its previous pose.
    mirror.interpolate(TICK_MS - 1)
    expect(walker.pos.x).toBe(0)
    expect(walker.pos.z).toBe(0)

    // alpha 0: the character sits at its previous pose.
    mirror.interpolate(TICK_MS)
    expect(walker.pos.x).toBe(0)
    expect(walker.pos.z).toBe(0)
    expect(walker.facing).toBe(0)
    // A placement is not blended: the character that moved 20 m is at its new pose, not its old one.
    expect(hopper.pos.x).toBe(20)
    expect(hopper.pos.z).toBe(0)
    // The route and the vessel sit at their previous poses.
    expect(fleet.routes[0].motion.distance).toBe(99)
    expect(vessel.x).toBe(10)
    expect(vessel.z).toBe(20)
    expect(vessel.heading).toBe(3)

    // alpha 0.5: the midpoint of the walk, the placement still at its new pose,
    // the route across the seam, the vessel heading on the shortest path.
    mirror.interpolate(TICK_MS + TICK_MS / 2)
    expect(walker.pos.x).toBe(1)
    expect(walker.pos.z).toBe(2)
    expect(walker.facing).toBeCloseTo(Math.PI / 4, 9)
    expect(hopper.pos.x).toBe(20)
    expect(hopper.pos.z).toBe(0)
    // Across the wrap seam the blend runs 99 -> 101, so the midpoint is 100 % 100 = 0, not 50.
    expect(fleet.routes[0].motion.distance).toBe(0)
    expect(vessel.x).toBeCloseTo(10.2, 9)
    expect(vessel.z).toBeCloseTo(20.1, 9)
    // The shortest-path blend of 3 and -3 goes through π, not the long way through 0.
    expect(vessel.heading).toBeCloseTo(Math.PI, 9)

    // alpha 1: the current pose.
    mirror.interpolate(TICK_MS + TICK_MS)
    expect(walker.pos.x).toBe(2)
    expect(walker.pos.z).toBe(4)
    expect(walker.facing).toBeCloseTo(Math.PI / 2, 9)
    expect(fleet.routes[0].motion.distance).toBe(1)
    expect(vessel.x).toBeCloseTo(10.4, 9)
    expect(vessel.z).toBeCloseTo(20.2, 9)
    expect(angleTo(vessel.heading, -3)).toBeCloseTo(0, 9)

    // A frame a whole tick later: alpha clamps to 1, the character holds its current pose.
    mirror.interpolate(TICK_MS + 2 * TICK_MS)
    expect(walker.pos.x).toBe(2)
    expect(walker.pos.z).toBe(4)

    // A record without a blend entry does not move: it never went through a message.
    const still = spawnTestCharacter('still', 'core', 5, 7)
    still.facing = 1.25
    mirror.interpolate(TICK_MS + TICK_MS / 2)
    expect(still.pos.x).toBe(5)
    expect(still.pos.z).toBe(7)
    expect(still.facing).toBe(1.25)
  })
})
