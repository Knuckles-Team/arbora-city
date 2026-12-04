/**
 * @file integrate.ts
 * @description Gravity, drag and weight follow the body (CITY-AVATAR-R023). The
 * engine integrates bodies at the physics substep; this file sets the gravity
 * each tick and computes the forces that game code passes to `applyForce`.
 */
import { GRAVITY_EARTH } from '../runtime/constants'
import type { PhysicsWorld, ShapeId, Vec3 } from './types'

/** Below this acceleration a body is in orbit: treated as zero gravity. */
export const ORBIT_G_THRESHOLD = 0.01

/** Surface gravity and radius of one celestial body. */
export interface GravityBody {
  readonly surfaceG: number
  readonly radiusM: number
}

const bodies = new Map<ShapeId, GravityBody>([[0, { surfaceG: GRAVITY_EARTH, radiusM: 6_371_000 }]])

/** Register the gravity of a celestial body by our id (the planet rows own the numbers). */
export const registerGravityBody = (bodyId: ShapeId, body: GravityBody): void => {
  bodies.set(bodyId, body)
}

// spec: CITY-AVATAR-R023
/** `surfaceG * (R / (R + h))^2`; under 0.01 m/s squared it reads 0 (free float). */
export const gravityAt = (bodyId: ShapeId, altitudeM: number): number => {
  const body = bodies.get(bodyId)
  if (!body) throw new Error(`BAD_ARGUMENT: unknown gravity body ${bodyId}`)
  const ratio = body.radiusM / (body.radiusM + Math.max(0, altitudeM))
  const g = body.surfaceG * ratio * ratio
  return g < ORBIT_G_THRESHOLD ? 0 : g
}

/** Where a frame sits over its celestial body. */
export interface GravityFrame {
  readonly bodyId: ShapeId
  readonly altitudeM: number
  /** Unit vector pointing away from the body's centre. */
  readonly up: Vec3
}

// spec: CITY-AVATAR-R023
/** Before each tick: set the world gravity to minus the local up times `gravityAt`. */
export const integrate = (world: PhysicsWorld, frame: GravityFrame): void => {
  const g = gravityAt(frame.bodyId, frame.altitudeM)
  world.setGravity([-frame.up[0] * g, -frame.up[1] * g, -frame.up[2] * g])
}

// spec: CITY-AVATAR-R023
/** Quadratic drag: `-0.5 * density * Cd * area * |v| * v`. */
export const dragForce = (velocity: Vec3, airDensity: number, cd: number, area: number): Vec3 => {
  const speed = Math.sqrt(velocity[0] * velocity[0] + velocity[1] * velocity[1] + velocity[2] * velocity[2])
  const k = -0.5 * airDensity * cd * area * speed
  return [k * velocity[0], k * velocity[1], k * velocity[2]]
}

/** Weight is mass times g. */
export const weight = (massKg: number, g: number): number => massKg * g

// spec: CITY-AVATAR-R023
/** Pass a force to the adapter; it is applied for the next step and cleared by the engine after it. A kinematic body ignores it. */
export const applyForce = (world: PhysicsWorld, id: ShapeId, force: Vec3): void => {
  world.applyForce(id, force)
}
