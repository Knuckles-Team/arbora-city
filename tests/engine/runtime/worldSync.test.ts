// spec: CITY-RUNTIME-R001.4
/**
 * @file worldSync.test.ts
 * @description CITY-RUNTIME-R001.4: the render interpolates between the two newest
 * snapshots. T-005: two `world` messages 50 ms apart (TICK_MS) carry one walking
 * character, one placement move beyond TELEPORT_M (12 m), one traffic route and one
 * water vessel; the frames across the tick read alpha = clamp((nowMs - arrivedMs) / TICK_MS, 0, 1).
 */
import { describe, expect, it } from 'vitest'
import { spawnTestCharacter, world } from '../../../src/engine/core/sim'
import { TICK_MS } from '../../../src/engine/runtime/constants'
import { createWorldMirror, type WorldDelta, type WorldScalars } from '../../../src/engine/runtime/worldSync'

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
const message = (over: Partial<WorldDelta>): WorldDelta => ({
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

describe('the world mirror', () => {
  // spec: CITY-RUNTIME-R001.4
  it('interpolate_blends_the_two_newest_snapshots', () => {
    const mirror = createWorldMirror()
    // The first message carries every record whole, as the worker posts it after a boot:
    // the walker at (0, 0) facing 0, the placer at (0, 0), a 100 m traffic route whose
    // distance sits one metre before the loop seam and a vessel at (10, 20) heading 3 rad.
    mirror.apply(
      message({
        full: true,
        characters: {
          order: ['walker', 'placer'],
          changed: { walker: character('walker', 0, 0, 0), placer: character('placer', 0, 0, 0) },
        },
        traffic: { routes: [{ points: [], distances: [], length: 100, laneOffset: 0, phase: 0, speed: 4, controls: [], motion: { distance: 99, waitingAt: null, waited: 0, passed: null } }] },
        trafficLive: { elapsed: 0, motions: [[99, null, 0, null, 4]] },
        waterStatic: [{ kind: 'yacht', route: [], maxSpeed: 6 }],
        waterLive: [[0, 1, 10, 20, 3, 3]],
      }),
      0,
    )
    // The second message, TICK_MS later: the walker walks 4.47 m (a walk, at most
    // TELEPORT_M) to (2, 4) facing pi/2; the placer moves 20 m (a placement, beyond
    // TELEPORT_M) to (20, 0); the route carries past the loop seam (99 -> 1 on a
    // 100 m loop); the vessel moves to (10.4, 20.2) and turns from 3 rad to -3 rad,
    // the short way through pi.
    mirror.apply(
      message({
        tick: 2,
        wallTick: 2,
        characters: { changed: { walker: character('walker', 2, 4, Math.PI / 2), placer: character('placer', 20, 0, Math.PI) } },
        trafficLive: { elapsed: 0.05, motions: [[1, null, 0, null, 4]] },
        waterLive: [[0, 1, 10.4, 20.2, -3, 3]],
      }),
      TICK_MS,
    )

    const walker = world.characters.find((c) => c.id === 'walker')!
    const placer = world.characters.find((c) => c.id === 'placer')!
    const fleet = world.traffic!
    const vessel = world.waterFleet[0]
    const route = fleet.routes[0]

    // A frame before the arrival: alpha clamps to 0 and the walker sits at its previous pose.
    mirror.interpolate(TICK_MS - 1)
    expect(walker.pos.x).toBe(0)
    expect(walker.pos.z).toBe(0)

    // alpha 0: the character sits at its previous pose; the placement already sits at
    // its new pose (it is not blended); the route and the vessel hold their previous poses.
    mirror.interpolate(TICK_MS)
    expect(walker.pos.x).toBe(0)
    expect(walker.pos.z).toBe(0)
    expect(walker.facing).toBe(0)
    expect(placer.pos.x).toBe(20)
    expect(placer.pos.z).toBe(0)
    expect(placer.facing).toBe(Math.PI)
    expect(route.motion.distance).toBe(99)
    expect(vessel.x).toBe(10)
    expect(vessel.z).toBe(20)
    expect(vessel.heading).toBe(3)

    // alpha 0.5: the walker is at the midpoint of its walk, facing a quarter turn in;
    // the placement still sits at its new pose; across the wrap seam the route blend
    // runs 99 -> 101, so its midpoint is 100 % 100 = 0, not the naive 50; the vessel
    // heading takes the shortest path, which passes through pi, not the long way through 0.
    mirror.interpolate(TICK_MS + TICK_MS / 2)
    expect(walker.pos.x).toBe(1)
    expect(walker.pos.z).toBe(2)
    expect(walker.facing).toBeCloseTo(Math.PI / 4, 9)
    expect(placer.pos.x).toBe(20)
    expect(placer.pos.z).toBe(0)
    expect(placer.facing).toBe(Math.PI)
    expect(route.motion.distance).toBe(0)
    expect(vessel.x).toBeCloseTo(10.2, 9)
    expect(vessel.z).toBeCloseTo(20.1, 9)
    expect(vessel.heading).toBeCloseTo(Math.PI, 9)

    // alpha 1: the walker is at its current pose; the route holds its current distance;
    // the vessel is at its current place and its heading equals -3 rad (mod 2 pi).
    mirror.interpolate(TICK_MS + TICK_MS)
    expect(walker.pos.x).toBe(2)
    expect(walker.pos.z).toBe(4)
    expect(walker.facing).toBeCloseTo(Math.PI / 2, 9)
    expect(placer.pos.x).toBe(20)
    expect(placer.pos.z).toBe(0)
    expect(route.motion.distance).toBe(1)
    expect(vessel.x).toBeCloseTo(10.4, 9)
    expect(vessel.z).toBeCloseTo(20.2, 9)
    expect(vessel.heading).toBeCloseTo(2 * Math.PI - 3, 9)

    // A frame a whole tick later: alpha clamps to 1 and the walker holds its current pose.
    mirror.interpolate(TICK_MS + 2 * TICK_MS)
    expect(walker.pos.x).toBe(2)
    expect(walker.pos.z).toBe(4)
    expect(route.motion.distance).toBe(1)

    // A record without a blend entry does not move: it never went through a message.
    const still = spawnTestCharacter('still', 'core', 5, 7)
    still.facing = 1.25
    mirror.interpolate(TICK_MS + TICK_MS / 2)
    mirror.interpolate(TICK_MS + 2 * TICK_MS)
    expect(still.pos.x).toBe(5)
    expect(still.pos.z).toBe(7)
    expect(still.facing).toBe(1.25)
  })
})
