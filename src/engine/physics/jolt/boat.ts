/**
 * @file boat.ts
 * @description Boats float on the waves through buoyancy impulses
 * (CITY-AVATAR-R009.4): 4 hull points sampled against `waveHeight`, each
 * submerged point lifts by water density times g times depth times its share of
 * the hull area, and thrust acts at the stern.
 */
import { GRAVITY_EARTH } from '../../runtime/constants'
import type { BoatInput, BoatProfile, BoatState, HullHandle, PhysicsWorld, ShapeId, Vec3 } from '../types'
import { LAYERS } from '../layers'
import { PhysicsError, internals, type WorldInternals } from './world'

/** Water density in kg per cubic metre. */
export const WATER_DENSITY = 1000
/** A boat refuses to move where the water is shallower than this. */
export const MIN_WATER_DEPTH_M = 0.8
const POINT_DAMPING = 0.7

interface Boat {
  readonly profile: BoatProfile
  readonly area: number
}
const boats = new WeakMap<WorldInternals, Map<ShapeId, Boat>>()

/** Add one boat hull as a box body of the profile's mass. */
export const createBoat = (world: PhysicsWorld, profile: BoatProfile): HullHandle => {
  const w = internals(world)
  const j = w.jolt
  const [hx, hy, hz] = profile.halfExtents
  const shape = new j.BoxShape(new j.Vec3(hx, hy, hz))
  w.createBody(profile.id, shape, profile.position, [0, 0, 0, 1], 'dynamic', LAYERS.vehicle, profile.massKg, undefined, false)
  let map = boats.get(w)
  if (!map) boats.set(w, (map = new Map()))
  map.set(profile.id, { profile, area: 4 * hx * hz })
  return { id: profile.id }
}

const read = (world: PhysicsWorld, boat: HullHandle, draftM: number, grounded: boolean): BoatState => {
  const rec = internals(world).records.get(boat.id)
  if (!rec) throw new PhysicsError('BAD_ARGUMENT', `unknown boat ${boat.id}`)
  const p = rec.body.GetPosition()
  const q = rec.body.GetRotation()
  const v = rec.body.GetLinearVelocity()
  return { position: [p.GetX(), p.GetY(), p.GetZ()], rotation: [q.GetX(), q.GetY(), q.GetZ(), q.GetW()], velocity: [v.GetX(), v.GetY(), v.GetZ()], draftM, grounded }
}

// spec: CITY-AVATAR-R009.4
/**
 * Apply the buoyancy, drag and thrust of one substep. The world step integrates them.
 * Over water under 0.8 m deep the boat will not move: thrust is cut and its horizontal speed is zeroed.
 */
export const stepHull = (world: PhysicsWorld, boat: HullHandle, input: BoatInput, tSec: number, _dt: number): BoatState => {
  const w = internals(world)
  const b = boats.get(w)?.get(boat.id)
  const rec = w.records.get(boat.id)
  if (!b || !rec) throw new PhysicsError('BAD_ARGUMENT', `unknown boat ${boat.id}`)
  const j = w.jolt
  const [hx, hy, hz] = b.profile.halfExtents
  const body = rec.body
  const bid = body.GetID()
  const share = b.area / 4
  const k = WATER_DENSITY * GRAVITY_EARTH * share
  const damp = POINT_DAMPING * 2 * Math.sqrt(k * (b.profile.massKg / 4))
  const wave = b.profile.waveHeight

  const p = body.GetPosition()
  const q = body.GetRotation()
  const v = body.GetLinearVelocity()
  const om = body.GetAngularVelocity()
  const [px, py, pz] = [p.GetX(), p.GetY(), p.GetZ()]
  const ax = q.RotateAxisX()
  const ay = q.RotateAxisY()
  const az = q.RotateAxisZ()
  const rotate = (x: number, y: number, z: number): Vec3 => [
    x * ax.GetX() + y * ay.GetX() + z * az.GetX(),
    x * ax.GetY() + y * ay.GetY() + z * az.GetY(),
    x * ax.GetZ() + y * ay.GetZ() + z * az.GetZ(),
  ]

  const force = new j.Vec3(0, 0, 0)
  const at = new j.RVec3(0, 0, 0)
  const push = (f: Vec3, pt: Vec3): void => {
    force.Set(f[0], f[1], f[2])
    at.Set(pt[0], pt[1], pt[2])
    w.bodies.AddForce(bid, force, at, j.EActivation_Activate)
  }

  // Buoyancy at the 4 keel corners, with vertical damping of the point's own motion.
  for (const [cx, cz] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]] as const) {
    const r = rotate(cx, -hy, cz)
    const pt: Vec3 = [px + r[0], py + r[1], pz + r[2]]
    const depth = wave(pt[0], pt[2], tSec) - pt[1]
    if (depth <= 0) continue
    const pointVy = v.GetY() + om.GetZ() * r[0] - om.GetX() * r[2]
    push([0, Math.max(0, k * depth - damp * pointVy), 0], pt)
  }

  // Linear drag and yaw damping act on the whole hull.
  const drag = b.profile.dragNsPerM
  push([-drag * v.GetX(), 0, -drag * v.GetZ()], [px, py, pz])
  const torque = new j.Vec3(0, -3000 * om.GetY() + input.steer * 0.3 * hz * b.profile.thrustN * 0.2, 0)
  w.bodies.AddTorque(bid, torque, j.EActivation_Activate)

  // Shallow water: depth is the water surface minus the terrain under the keel centre (the ray starts below the hull so it never hits the boat).
  const ground = world.raycast([px, py - hy - 0.05, pz], [0, -1, 0], 200)
  const waterDepth = ground ? wave(px, pz, tSec) - ground.point[1] : Infinity
  const grounded = waterDepth < MIN_WATER_DEPTH_M
  if (grounded) {
    const still = new j.Vec3(0, v.GetY(), 0)
    w.bodies.SetLinearVelocity(bid, still)
  } else if (input.throttle !== 0) {
    const f = rotate(0, 0, input.throttle * b.profile.thrustN)
    const stern = rotate(0, 0, -hz)
    push(f, [px + stern[0], py + stern[1], pz + stern[2]])
  }
  const draft = wave(px, pz, tSec) - (py - hy)
  return read(world, boat, draft, grounded)
}
