/**
 * @file integrate.test.ts
 * @description CITY-AVATAR-R023: gravity, orbit, drag, force and bounce follow the body.
 */
// spec: CITY-AVATAR-R023
import { beforeAll, describe, expect, it } from 'vitest'
import { applyForce, dragForce, gravityAt, integrate, weight } from '../../../src/engine/physics/integrate'
import { createPhysicsWorld, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { LAYERS } from '../../../src/engine/physics/layers'
import { PHYSICS_SETTINGS, type PhysicsWorld, type Vec3 } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const ball = (id: number, y: number, extra: object = {}) => ({
  id,
  shape: { kind: 'sphere', radius: 0.5 } as const,
  pose: { position: [0, y, 0] as const, rotation: [0, 0, 0, 1] as const },
  motion: 'dynamic' as const,
  layer: LAYERS.prop,
  massKg: 1,
  ...extra,
})
const earth = { bodyId: 0, altitudeM: 0, up: [0, 1, 0] as Vec3 }
const run = (world: PhysicsWorld, steps: number, each?: () => void): void => {
  for (let i = 0; i < steps; i++) {
    each?.()
    stepPhysics(world, 1 / 60)
  }
}

describe('integration', () => {
  // spec: CITY-AVATAR-R023
  it('gravity_orbit_drag_force_and_bounce', () => {
    expect(gravityAt(0, 0)).toBeCloseTo(9.81, 6)
    expect(gravityAt(0, 400_000)).toBeLessThan(9.81)
    expect(gravityAt(0, 1e9)).toBe(0)
    expect(weight(2, 9.81)).toBeCloseTo(19.62, 6)

    // A body falls 4.9 m in 1.0 s at 9.81.
    const fall = createPhysicsWorld(1, PHYSICS_SETTINGS.phone)
    fall.addBody(ball(1, 100))
    integrate(fall, earth)
    run(fall, 60)
    expect(100 - (fall.bodyState(1)?.position[1] ?? 0)).toBeGreaterThan(4.9)
    expect(100 - (fall.bodyState(1)?.position[1] ?? 0)).toBeLessThan(5.1)

    // In orbit it keeps its velocity.
    integrate(fall, { bodyId: 0, altitudeM: 1e9, up: [0, 1, 0] })
    fall.addBody(ball(2, 500, { velocity: [3, 0, 0] }))
    run(fall, 60)
    expect(fall.bodyState(2)?.velocity[0]).toBeCloseTo(3, 4)
    expect(fall.bodyState(2)?.velocity[1]).toBeCloseTo(0, 4)
    fall.dispose()

    // Drag caps a fall below the free-fall speed.
    const drag = createPhysicsWorld(2, PHYSICS_SETTINGS.phone)
    drag.addBody(ball(1, 5000))
    integrate(drag, earth)
    run(drag, 600, () => applyForce(drag, 1, dragForce(drag.bodyState(1)?.velocity ?? [0, 0, 0], 1.225, 0.5, 0.8)))
    const speed = -(drag.bodyState(1)?.velocity[1] ?? 0)
    // Terminal speed is sqrt(m g / (0.5 rho Cd A)) = 6.33 m/s; free fall would reach 98 m/s in 10 s.
    expect(speed).toBeLessThan(9.81 * 10)
    expect(speed).toBeGreaterThan(6.1)
    expect(speed).toBeLessThan(6.6)
    drag.dispose()

    // A 0.5 restitution ball rebounds to 25% of its drop height.
    const bounce = createPhysicsWorld(3, PHYSICS_SETTINGS.phone)
    bounce.loadChunk({ chunkId: 1, terrain: { id: 9, originX: -32, originZ: -32, samples: 65, heights: new Float32Array(65 * 65) } })
    bounce.addBody(ball(1, 4.5, { restitution: 0.5 }))
    integrate(bounce, earth)
    let peak = 0
    let bounced = false
    run(bounce, 240, () => {
      const v = bounce.bodyState(1)?.velocity[1] ?? 0
      if (v > 0.5) bounced = true
      if (bounced) peak = Math.max(peak, (bounce.bodyState(1)?.position[1] ?? 0) - 0.5)
    })
    expect(peak / 4).toBeGreaterThan(0.22)
    expect(peak / 4).toBeLessThan(0.28)
    bounce.dispose()

    // A kinematic body ignores a force.
    const kin = createPhysicsWorld(4, PHYSICS_SETTINGS.phone)
    kin.addBody(ball(1, 10, { motion: 'kinematic' }))
    integrate(kin, earth)
    run(kin, 30, () => applyForce(kin, 1, [1000, 1000, 1000]))
    expect(kin.bodyState(1)?.position).toEqual([0, 10, 0])
    kin.dispose()
  })
})
