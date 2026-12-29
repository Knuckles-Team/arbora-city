// spec: CITY-RUNTIME-R001.4
/**
 * @file worldSync.test.ts
 * @description CITY-RUNTIME-R001.4 — the render interpolates between the
 * two newest snapshots: at alpha 0 a character sits at its previous pose,
 * at alpha 0.5 at the midpoint and at alpha 1 at its current pose; a move
 * longer than TELEPORT_M (12 m) is a placement and is not blended; a
 * traffic route distance blends across the loop seam; a vessel heading
 * takes the shortest-path blend; a record without a blend entry does not
 * move.
 */
import { describe, expect, it } from 'vitest'
import { world } from '../../../src/engine/core/sim'
import type { TrafficRoute } from '../../../src/engine/core/render3d/traffic'
import { createWorldMirror, type WorldDelta } from '../../../src/engine/runtime/worldSync'
import { TICK_MS } from '../../../src/engine/runtime/constants'

const T1 = 1000
const T2 = T1 + 20
const T3 = T2 + 50

function delta(over: Partial<WorldDelta>): WorldDelta {
  return {
    type: 'world',
    tick: 0,
    wallTick: 0,
    provenance: 'demo',
    full: false,
    scenarioState: null,
    scalars: {
      day: 1,
      clock: 0,
      absGameS: 0,
      activity: world.activity,
      characterTargetCount: 0,
      commercialFootTraffic: 0,
      initialized: true,
      stats: world.stats,
      firstVisit: world.firstVisit,
    },
    roadGraphVersion: -1,
    busEvents: [],
    applied: [],
    ...over,
  }
}

// A loop of 100 m with the four motion numbers the mirror writes.
function route(): TrafficRoute {
  return {
    points: [],
    distances: [],
    length: 100,
    laneOffset: 0,
    phase: 0,
    speed: 0,
    controls: [],
    motion: { distance: 0, waitingAt: 0, waited: 0, passed: 0 },
  } as unknown as TrafficRoute
}

describe('CITY-RUNTIME-R001.4 world mirror interpolation', () => {
  it('interpolate_blends_the_two_newest_snapshots', () => {
    const mirror = createWorldMirror()
    const char = (id: string, x: number, z: number, facing: number): string =>
      JSON.stringify({ id, pos: { x, z }, facing })

    // Message 1 (full): the character at (0, 0) facing 3.0, a 100 m loop
    // with the vehicle at 90 m and a vessel at (0, 0) heading 3.0.
    mirror.apply(
      delta({
        full: true,
        tick: 1,
        characters: { order: ['c1'], changed: { c1: char('c1', 0, 0, 3.0) } },
        traffic: { routes: [route()] },
        trafficLive: { elapsed: 0, motions: [[90, 0, 0, 0, 0]] },
        waterStatic: [{ kind: 'yacht', route: [], maxSpeed: 10 }],
        waterLive: [[0, 1, 0, 0, 3.0, 0]],
      }),
      T1,
    )
    // A record the mirror never saw: it holds no blend entry.
    world.characters.push({ id: 'c3', pos: { x: 5, z: 5 }, facing: 0 } as never)

    // Message 2: the character walks 2 m to (2, 0) and turns across the
    // seam to -3.0; the vehicle wraps to 10 m; the vessel moves to (2, 0)
    // and turns across the seam.
    mirror.apply(
      delta({
        tick: 2,
        characters: { changed: { c1: char('c1', 2, 0, -3.0) } },
        trafficLive: { elapsed: 1, motions: [[10, 0, 0, 0, 0]] },
        waterLive: [[0, 1, 2, 0, -3.0, 0]],
      }),
      T2,
    )

    const c1 = world.characters.find((c) => c.id === 'c1') as unknown as {
      pos: { x: number; z: number };
      facing: number;
    }
    const c3 = world.characters.find((c) => c.id === 'c3') as unknown as { pos: { x: number; z: number } }
    const vessel = world.waterFleet[0]

    // At alpha 0 the render sits at the previous pose — one tick behind.
    mirror.interpolate(T2)
    expect(c1.pos.x).toBe(0)
    expect(c1.pos.z).toBe(0)
    expect(c1.facing).toBeCloseTo(3.0, 9)
    expect(world.traffic!.routes[0].motion.distance).toBe(90)
    expect(vessel.x).toBe(0)
    expect(vessel.heading).toBeCloseTo(3.0, 9)

    // At alpha 0.5 it sits at the midpoint: the position lerps, the facing
    // takes the shortest path across the seam, the route distance blends
    // across the wrap (90 -> 110 over the seam, 100 % 100 = 0).
    mirror.interpolate(T2 + TICK_MS / 2)
    expect(c1.pos.x).toBeCloseTo(1, 9)
    expect(c1.pos.z).toBeCloseTo(0, 9)
    expect(c1.facing).toBeCloseTo(Math.PI, 9)
    expect(world.traffic!.routes[0].motion.distance).toBeCloseTo(0, 9)
    expect(vessel.x).toBeCloseTo(1, 9)
    expect(vessel.heading).toBeCloseTo(Math.PI, 9)

    // At alpha 1 it sits at the current pose; -3.0 and 3.283… are the same
    // heading, and the route distance lands on 10.
    mirror.interpolate(T2 + TICK_MS)
    expect(c1.pos.x).toBeCloseTo(2, 9)
    expect(c1.facing).toBeCloseTo(-3.0 + Math.PI * 2, 9)
    expect(world.traffic!.routes[0].motion.distance).toBeCloseTo(10, 9)
    expect(vessel.x).toBeCloseTo(2, 9)
    expect(vessel.heading).toBeCloseTo(-3.0 + Math.PI * 2, 9)

    // The alpha clamps at both ends.
    mirror.interpolate(T2 - 100)
    expect(c1.pos.x).toBe(0)
    mirror.interpolate(T2 + 10 * TICK_MS)
    expect(c1.pos.x).toBeCloseTo(2, 9)

    // A record without a blend entry does not move.
    expect(c3.pos.x).toBe(5)
    expect(c3.pos.z).toBe(5)

    // Message 3: a placement of 20 m — beyond TELEPORT_M — is not blended;
    // the character draws at its new pose at every alpha.
    mirror.apply(delta({ tick: 3, characters: { changed: { c1: char('c1', 22, 0, -3.0) } } }), T3)
    mirror.interpolate(T3)
    expect(c1.pos.x).toBe(22)
    mirror.interpolate(T3 + TICK_MS / 2)
    expect(c1.pos.x).toBe(22)
    mirror.interpolate(T3 + TICK_MS)
    expect(c1.pos.x).toBe(22)
  })
})
