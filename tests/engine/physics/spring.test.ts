/**
 * @file spring.test.ts
 * @description CITY-AVATAR-R025: one force law for camera arms.
 */
// spec: CITY-AVATAR-R025
import { describe, expect, it } from 'vitest'
import { createSpringWithRestLength, setSpringDamping, setSpringStiffness, springForce } from '../../../src/engine/physics/spring'

const rest = { x: 0, y: 0, z: 0 }

describe('springs', () => {
  // spec: CITY-AVATAR-R025
  it('rest_stretch_and_damping_numbers', () => {
    // At rest length the force is zero.
    const atRest = createSpringWithRestLength({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, 1)
    expect(springForce(atRest, rest).magnitude).toBe(0)

    // A 0.1 m stretch at k 200 gives 20 N, pulling the points together.
    const stretched = setSpringDamping(setSpringStiffness(createSpringWithRestLength({ x: 0, y: 0, z: 0 }, { x: 1.1, y: 0, z: 0 }, 1), 200), 0)
    const f = springForce(stretched, rest)
    expect(f.magnitude).toBeCloseTo(20, 6)
    expect(f.force.x).toBeCloseTo(-20, 6)

    // Damping opposes the motion along the axis.
    const damped = setSpringDamping(setSpringStiffness(atRest, 200), 10)
    expect(springForce(damped, { x: 2, y: 0, z: 0 }).force.x).toBeCloseTo(-20, 6)
    expect(springForce(damped, { x: -2, y: 0, z: 0 }).force.x).toBeCloseTo(20, 6)
  })
})
