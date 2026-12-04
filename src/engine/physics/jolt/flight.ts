/**
 * @file flight.ts
 * @description Planes and helicopters apply our flight forces to one engine
 * body (CITY-AVATAR-R009.5). The forces are computed here from the lift, drag
 * and rate laws of the row; the engine integrates them with `AddForce` and
 * `AddTorque`. All trigonometry goes through `detmath`.
 */
import { PI, datan2, dcos, dsin } from '../../arch/detmath'
import { GRAVITY_EARTH } from '../../runtime/constants'
import { LAYERS } from '../layers'
import type { AircraftProfile, AircraftState, HeliInput, HullHandle, PhysicsWorld, PlaneInput, ShapeId, Vec3 } from '../types'
import { PhysicsError, internals, type WorldInternals } from './world'

/** Air density at sea level in kg per cubic metre. */
export const AIR_DENSITY = 1.225
/** The angle of attack at which lift peaks, in degrees. */
export const STALL_ALPHA_DEG = 15
/** Past the stall angle lift falls to this share of its peak. */
export const POST_STALL_LIFT = 0.4
/** The rotor tilts at most this far from vertical at full cyclic, in degrees. */
export const MAX_CYCLIC_DEG = 20
/** Oswald efficiency used for induced drag. */
const OSWALD = 0.8
/** Seconds in which a rate command closes the gap to the commanded rate. */
const RATE_RESPONSE_S = 0.25
const DEG = PI / 180

interface Aircraft {
  readonly profile: AircraftProfile
}
const aircraft = new WeakMap<WorldInternals, Map<ShapeId, Aircraft>>()

/** Add one aircraft hull as a box body of the profile's mass. */
export const createAircraft = (world: PhysicsWorld, profile: AircraftProfile): HullHandle => {
  const w = internals(world)
  const j = w.jolt
  const [hx, hy, hz] = profile.halfExtents
  const shape = new j.BoxShape(new j.Vec3(hx, hy, hz))
  w.createBody(profile.id, shape, profile.position, profile.rotation, 'dynamic', LAYERS.vehicle, profile.massKg, undefined, false, {
    ...(profile.velocity ? { velocity: profile.velocity } : {}),
  })
  let map = aircraft.get(w)
  if (!map) aircraft.set(w, (map = new Map()))
  map.set(profile.id, { profile })
  return { id: profile.id }
}

/** The lift coefficient: 2 pi alpha up to 15 degrees, 40% of that peak beyond. */
export const liftCoefficient = (alphaRad: number): number => {
  const peakAlpha = STALL_ALPHA_DEG * DEG
  const sign = alphaRad < 0 ? -1 : 1
  const a = Math.abs(alphaRad)
  return sign * (a <= peakAlpha ? 2 * PI * a : 2 * PI * peakAlpha * POST_STALL_LIFT)
}

type Body = NonNullable<ReturnType<WorldInternals['records']['get']>>['body']
interface Frame {
  readonly body: Body
  readonly x: Vec3
  readonly y: Vec3
  readonly z: Vec3
}

const axes = (w: WorldInternals, id: ShapeId): Frame => {
  const rec = w.records.get(id)
  if (!rec) throw new PhysicsError('BAD_ARGUMENT', `unknown aircraft ${id}`)
  const q = rec.body.GetRotation()
  const x = q.RotateAxisX()
  const y = q.RotateAxisY()
  const z = q.RotateAxisZ()
  return { body: rec.body, x: [x.GetX(), x.GetY(), x.GetZ()], y: [y.GetX(), y.GetY(), y.GetZ()], z: [z.GetX(), z.GetY(), z.GetZ()] }
}

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const add3 = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const scale3 = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s]
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

const readState = (body: Body, alphaDeg: number, liftN: number): AircraftState => {
  const p = body.GetPosition()
  const q = body.GetRotation()
  const v = body.GetLinearVelocity()
  return { position: [p.GetX(), p.GetY(), p.GetZ()], rotation: [q.GetX(), q.GetY(), q.GetZ(), q.GetW()], velocity: [v.GetX(), v.GetY(), v.GetZ()], alphaDeg, liftN }
}

/** The box inertia about the body axes. */
const inertia = (profile: AircraftProfile): Vec3 => {
  const [hx, hy, hz] = profile.halfExtents
  const m = profile.massKg / 3
  return [m * (hy * hy + hz * hz), m * (hx * hx + hz * hz), m * (hx * hx + hy * hy)]
}

/** Torque that closes the gap between the body's rates and the commanded rates (local axes) in `RATE_RESPONSE_S`. */
const rateTorque = (w: WorldInternals, f: Frame, profile: AircraftProfile, target: Vec3): void => {
  const j = w.jolt
  const om = f.body.GetAngularVelocity()
  const world: Vec3 = [om.GetX(), om.GetY(), om.GetZ()]
  const local: Vec3 = [dot(world, f.x), dot(world, f.y), dot(world, f.z)]
  const I = inertia(profile)
  const t: Vec3 = [
    (I[0] * (target[0] - local[0])) / RATE_RESPONSE_S,
    (I[1] * (target[1] - local[1])) / RATE_RESPONSE_S,
    (I[2] * (target[2] - local[2])) / RATE_RESPONSE_S,
  ]
  const tw = add3(add3(scale3(f.x, t[0]), scale3(f.y, t[1])), scale3(f.z, t[2]))
  const v = new j.Vec3(tw[0], tw[1], tw[2])
  w.bodies.AddTorque(f.body.GetID(), v, j.EActivation_Activate)
  j.destroy(v)
}

const pushForce = (w: WorldInternals, f: Frame, force: Vec3): void => {
  const j = w.jolt
  const v = new j.Vec3(force[0], force[1], force[2])
  w.bodies.AddForce(f.body.GetID(), v, j.EActivation_Activate)
  j.destroy(v)
}

const aircraftOf = (w: WorldInternals, id: ShapeId): Aircraft => {
  const a = aircraft.get(w)?.get(id)
  if (!a) throw new PhysicsError('BAD_ARGUMENT', `unknown aircraft ${id}`)
  return a
}

// spec: CITY-AVATAR-R009.5
/**
 * Apply the lift, drag, thrust and rate torques of one plane substep. The nose is the body's +z axis, the wing
 * normal its +y axis and the right wing its +x axis. Lift is `0.5 * 1.225 * v^2 * area * cl`; drag is the constant
 * coefficient plus the induced term `cl^2 / (pi * e * aspect ratio)`.
 */
export const stepPlane = (world: PhysicsWorld, plane: HullHandle, input: PlaneInput, _dt: number): AircraftState => {
  const w = internals(world)
  const p = aircraftOf(w, plane.id).profile
  const f = axes(w, plane.id)
  const vel = f.body.GetLinearVelocity()
  const v: Vec3 = [vel.GetX(), vel.GetY(), vel.GetZ()]
  const vz = dot(v, f.z)
  const vy = dot(v, f.y)
  const speed2 = dot(v, v)
  // Angle of attack: positive when the velocity points below the nose.
  const alpha = vz > 0.1 ? datan2(-vy, vz) : 0
  const cl = liftCoefficient(alpha)
  const q = 0.5 * AIR_DENSITY * speed2
  const liftN = q * p.wingAreaM2 * cl
  const cd = p.cd0 + (cl * cl) / (PI * OSWALD * p.aspectRatio)
  const speed = Math.sqrt(speed2)
  let force: Vec3 = scale3(f.y, liftN)
  if (speed > 1e-3) force = add3(force, scale3(v, (-q * p.wingAreaM2 * cd) / speed))
  force = add3(force, scale3(f.z, clamp(input.throttle, 0, 1) * p.thrustN))
  pushForce(w, f, force)
  const rates = p.maxRates
  // Positive elevator pitches the nose up (about -x), positive aileron rolls right (about -z), positive rudder yaws right (about +y).
  rateTorque(w, f, p, [-clamp(input.elevator, -1, 1) * rates[0], clamp(input.rudder, -1, 1) * rates[2], -clamp(input.aileron, -1, 1) * rates[1]])
  return readState(f.body, (alpha * 180) / PI, liftN)
}

// spec: CITY-AVATAR-R009.5
/**
 * Apply the rotor thrust and yaw of one helicopter substep. At zero collective the thrust cancels weight, so the
 * helicopter holds its altitude; collective adds up to 50% around it. Cyclic tilts the thrust up to 20 degrees.
 * A small damping settles the hover.
 */
export const stepHeli = (world: PhysicsWorld, heli: HullHandle, input: HeliInput, _dt: number): AircraftState => {
  const w = internals(world)
  const p = aircraftOf(w, heli.id).profile
  const f = axes(w, heli.id)
  const vel = f.body.GetLinearVelocity()
  const v: Vec3 = [vel.GetX(), vel.GetY(), vel.GetZ()]
  const hover = p.massKg * GRAVITY_EARTH
  const thrust = hover * (1 + 0.5 * clamp(input.collective, -1, 1))
  // The rotor axis starts at the airframe up and leans by the cyclic: pitch toward +z, roll toward +x.
  const tiltP = clamp(input.cyclicPitch, -1, 1) * MAX_CYCLIC_DEG * DEG
  const tiltR = clamp(input.cyclicRoll, -1, 1) * MAX_CYCLIC_DEG * DEG
  const axis: Vec3 = [dsin(tiltR), dcos(tiltP) * dcos(tiltR), dsin(tiltP)]
  const up: Vec3 = add3(add3(scale3(f.x, axis[0]), scale3(f.y, axis[1])), scale3(f.z, axis[2]))
  let force = scale3(up, thrust)
  force = add3(force, [-0.05 * p.massKg * v[0], -0.6 * p.massKg * v[1], -0.05 * p.massKg * v[2]])
  pushForce(w, f, force)
  rateTorque(w, f, p, [0, clamp(input.pedal, -1, 1) * p.maxRates[2], 0])
  return readState(f.body, 0, thrust)
}
