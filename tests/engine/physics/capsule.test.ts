/**
 * @file capsule.test.ts
 * @description CITY-AVATAR-R009.2: the character controller slides, steps, refuses slopes and snaps.
 */
// spec: CITY-AVATAR-R009.2
import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacter, moveCharacter } from '../../../src/engine/physics/jolt/character'
import { createPhysicsWorld, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { LAYERS } from '../../../src/engine/physics/layers'
import { PHYSICS_SETTINGS, type PhysicsWorld, type Vec3 } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
const flat = { id: 1, originX: -64, originZ: -64, samples: 129, heights: new Float32Array(129 * 129) }
const world = (id: number, extra: Parameters<PhysicsWorld['loadChunk']>[0] extends infer C ? Partial<C> : never = {}): PhysicsWorld => {
  const w = createPhysicsWorld(id, PHYSICS_SETTINGS.phone)
  w.loadChunk({ chunkId: 1, terrain: flat, ...extra })
  return w
}
const walk = (w: PhysicsWorld, start: Vec3, velocity: Vec3, seconds: number) => {
  const ch = createCharacter(w, 900, start)
  let state = moveCharacter(w, ch, [0, 0, 0], DT)
  for (let i = 0; i < Math.round(seconds / DT); i++) state = moveCharacter(w, ch, velocity, DT)
  return { ch, state }
}

describe('the character controller', () => {
  // spec: CITY-AVATAR-R009.2
  it('slide_step_slope_and_snap', () => {
    // Walking into a wall at 45 degrees slides along it: x stops at the wall minus the radius, z keeps going.
    const wall = world(1, { buildings: [{ id: 2, center: [10.5, 2, 0], halfExtents: [0.5, 2, 30] }] })
    const slide = walk(wall, [0, 0, 0], [4.24, 0, 4.24], 3)
    expect(slide.state.position[0]).toBeGreaterThan(9.5)
    expect(slide.state.position[0]).toBeLessThan(9.75)
    expect(slide.state.position[2]).toBeGreaterThan(5)
    wall.dispose()

    // A 0.3 m step climbs and a 0.4 m step blocks.
    for (const [height, climbs] of [[0.3, true], [0.4, false]] as const) {
      const w = world(2, { buildings: [{ id: 2, center: [10, height / 2, 0], halfExtents: [3, height / 2, 5] }] })
      const r = walk(w, [5, 0, 0], [3, 0, 0], 2)
      if (climbs) {
        expect(r.state.position[0]).toBeGreaterThan(8)
        expect(r.state.position[1]).toBeCloseTo(height, 1)
      } else {
        expect(r.state.position[0]).toBeLessThan(7.4)
      }
      w.dispose()
    }

    // A 45 degree slope refuses: the walker does not get up it.
    const heights = new Float32Array(129 * 129)
    for (let z = 0; z < 129; z++) for (let x = 0; x < 129; x++) heights[z * 129 + x] = Math.max(0, x - 64 - 10)
    const ramp = world(3, { terrain: { ...flat, heights } })
    const up = walk(ramp, [-5, 0, 0], [4, 0, 0], 4)
    expect(up.state.position[0]).toBeLessThan(11)
    expect(up.state.position[1]).toBeLessThan(1)
    ramp.dispose()

    // Walking off a 0.15 m kerb stays grounded on every substep.
    const kerb = world(4, { buildings: [{ id: 2, center: [0, 0.075, 0], halfExtents: [3, 0.075, 5] }] })
    const ch = createCharacter(kerb, 900, [0, 0.15, 0])
    for (let i = 0; i < 5; i++) moveCharacter(kerb, ch, [0, 0, 0], DT)
    let grounded = true
    let last = moveCharacter(kerb, ch, [3, 0, 0], DT)
    for (let i = 0; i < 90; i++) {
      last = moveCharacter(kerb, ch, [3, 0, 0], DT)
      grounded &&= last.grounded
    }
    expect(last.position[0]).toBeGreaterThan(3.5)
    expect(grounded).toBe(true)
    expect(last.position[1]).toBeCloseTo(0, 1)
    kerb.dispose()

    // A walker on a platform moving at 2 m/s keeps pace within 1%.
    const mover = world(5)
    mover.addBody({ id: 70, shape: { kind: 'box', halfExtents: [3, 0.25, 3] }, pose: { position: [0, 0.25, 0], rotation: [0, 0, 0, 1] }, motion: 'kinematic', layer: LAYERS.vehicle })
    const rider = createCharacter(mover, 900, [0, 0.5, 0])
    for (let i = 0; i < 30; i++) {
      mover.moveKinematic(70, { position: [0, 0.25, 0], rotation: [0, 0, 0, 1] }, DT)
      moveCharacter(mover, rider, [0, 0, 0], DT)
      stepPhysics(mover, DT)
    }
    // Pace is the steady-state speed: the walker reads the ground velocity one substep late, a constant lag.
    let mid = 0
    let end = 0
    for (let i = 1; i <= 120; i++) {
      mover.moveKinematic(70, { position: [(i * 2) / 60, 0.25, 0], rotation: [0, 0, 0, 1] }, DT)
      const x = moveCharacter(mover, rider, [0, 0, 0], DT).position[0]
      stepPhysics(mover, DT)
      if (i === 30) mid = x
      if (i === 120) end = x
    }
    expect((end - mid) / 3).toBeGreaterThan(0.99)
    expect((end - mid) / 3).toBeLessThan(1.01)
    mover.dispose()
  })
})
