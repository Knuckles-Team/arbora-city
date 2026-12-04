/**
 * @file wheeled.ts
 * @description Wheeled vehicles run the engine's wheeled vehicle controller
 * (CITY-AVATAR-R009.3). This is the only code that turns a `VehicleTuning` into
 * controller settings. No tyre or suspension force runs beside the controller.
 */
import { LAYERS } from '../layers'
import type { PhysicsWorld, ShapeId, VehicleInput, VehicleState, WheeledHandle, WheeledProfile } from '../types'
import type { JoltModule } from './factory'
import { objectLayerOf } from './layers'
import { PhysicsError, internals, type WorldInternals } from './world'

type Jolt = JoltModule
interface Wheeled {
  readonly constraint: InstanceType<Jolt['VehicleConstraint']>
  readonly controller: InstanceType<Jolt['WheeledVehicleController']>
  readonly profile: WheeledProfile
  readonly wheelCount: number
  readonly restLength: number
  steerDeg: number
}
const vehicles = new WeakMap<WorldInternals, Map<ShapeId, Wheeled>>()

/** Steering angle in degrees: 35 at rest falling to 8 at top speed. */
export const steerAngleDeg = (speedMps: number, topSpeedMps: number): number => 35 - 27 * Math.min(1, Math.abs(speedMps) / topSpeedMps)

/**
 * Gain from our friction factor (1 at the peak) to the controller's friction value. Measured: with a gain of 5 the
 * reference sedan stops from 100 km/h in 41.7 m on the controller, the 42 m of CITY-DRIVING-R009.7. The controller's
 * own slip-to-force law carries about a fifth of the coefficient a textbook tyre would.
 */
export const FRICTION_GAIN = 5

/** Spring frequency and damping ratio of every wheel's suspension. */
export const SUSPENSION = { frequencyHz: 1.5, dampingRatio: 0.5 } as const

const curve = (j: Jolt, points: ReadonlyArray<readonly [number, number]>, xScale = 1, yScale = 1) => {
  const c = new j.LinearCurve()
  for (const [x, y] of points) c.AddPoint(x * xScale, y * yScale)
  c.Sort()
  return c
}

// spec: CITY-AVATAR-R009.3
/** Build one wheeled vehicle. Refuses `BAD_ARGUMENT` for a profile with fewer than 4 wheels. */
export const createWheeled = (world: PhysicsWorld, profile: WheeledProfile): WheeledHandle => {
  const t = profile.tuning
  if (t.wheels < 4) throw new PhysicsError('BAD_ARGUMENT', `a wheeled vehicle needs 4 wheels, got ${t.wheels}`)
  const w = internals(world)
  const j = w.jolt
  const [hx, hy, hz] = profile.halfExtents

  const box = new j.BoxShapeSettings(new j.Vec3(hx, hy, hz))
  const shape = new j.OffsetCenterOfMassShapeSettings(new j.Vec3(0, -hy, 0), box).Create().Get()
  shape.AddRef()
  const record = w.createBody(profile.id, shape, profile.position, profile.rotation, 'dynamic', LAYERS.vehicle, t.massKg, undefined, false, {
    ...(profile.velocity ? { velocity: profile.velocity } : {}),
  })

  const settings = new j.VehicleConstraintSettings()
  settings.mUp = new j.Vec3(0, 1, 0)
  settings.mForward = new j.Vec3(0, 0, 1)
  // Wheels: axles along the length, two per axle for 4 wheels; extra pairs for 6.
  const axles = t.wheels / 2
  const wheelY = -hy + profile.wheelRadiusM * 0.5
  const longMax = t.suspension.restLengthM + t.suspension.travelM / 2
  const longMin = t.suspension.restLengthM - t.suspension.travelM / 2
  const steerMax = (35 * Math.PI) / 180
  for (let a = 0; a < axles; a++) {
    const z = axles === 1 ? 0 : (profile.wheelbaseM / 2) * (1 - (2 * a) / (axles - 1))
    for (const side of [-1, 1]) {
      const wheel = new j.WheelSettingsWV()
      wheel.mPosition = new j.Vec3((side * profile.trackM) / 2, wheelY, z)
      wheel.mSuspensionDirection = new j.Vec3(0, -1, 0)
      wheel.mSteeringAxis = new j.Vec3(0, 1, 0)
      wheel.mWheelUp = new j.Vec3(0, 1, 0)
      wheel.mWheelForward = new j.Vec3(0, 0, 1)
      wheel.mSuspensionMinLength = longMin
      wheel.mSuspensionMaxLength = longMax
      wheel.mSuspensionSpring.mMode = j.ESpringMode_FrequencyAndDamping
      wheel.mSuspensionSpring.mFrequency = SUSPENSION.frequencyHz
      wheel.mSuspensionSpring.mDamping = SUSPENSION.dampingRatio
      wheel.mRadius = profile.wheelRadiusM
      wheel.mWidth = profile.wheelWidthM
      wheel.mMaxSteerAngle = a === 0 ? steerMax : 0
      wheel.mMaxBrakeTorque = 3000
      wheel.mMaxHandBrakeTorque = a === axles - 1 ? 4000 : 0
      wheel.mLongitudinalFriction = curve(j, t.longitudinalFriction, 1, FRICTION_GAIN)
      wheel.mLateralFriction = curve(j, t.lateralFriction.map(([deg, f]) => [(deg * Math.PI) / 180, f] as const), 1, FRICTION_GAIN)
      settings.mWheels.push_back(wheel)
    }
  }

  const controller = new j.WheeledVehicleControllerSettings()
  controller.mEngine.mMaxTorque = t.maxTorqueNm
  controller.mEngine.mMinRPM = t.minRpm
  controller.mEngine.mMaxRPM = t.maxRpm
  controller.mEngine.mNormalizedTorque = curve(j, t.torqueCurve, 1 / t.maxRpm)
  controller.mTransmission.mMode = j.ETransmissionMode_Auto
  controller.mTransmission.mGearRatios.clear()
  for (const g of t.gearRatios) controller.mTransmission.mGearRatios.push_back(g)
  controller.mTransmission.mReverseGearRatios.clear()
  controller.mTransmission.mReverseGearRatios.push_back(t.reverseRatio)
  controller.mTransmission.mSwitchTime = t.clutchS
  controller.mTransmission.mShiftUpRPM = t.shiftUpRpm
  controller.mTransmission.mShiftDownRPM = t.shiftDownRpm
  controller.mTransmission.mClutchStrength = 10
  controller.mDifferentials.clear()
  // Rear axle drives: the last two wheels.
  const last = t.wheels - 1
  const diff = new j.VehicleDifferentialSettings()
  diff.mLeftWheel = last - 1
  diff.mRightWheel = last
  diff.mDifferentialRatio = 3.4
  diff.mEngineTorqueRatio = 1
  controller.mDifferentials.push_back(diff)
  settings.mController = controller

  const constraint = new j.VehicleConstraint(record.body, settings)
  // The wheel rays act as the vehicle layer, so they hit terrain, roads, buildings and props.
  constraint.SetVehicleCollisionTester(new j.VehicleCollisionTesterRay(objectLayerOf(LAYERS.vehicle)))
  w.system.AddConstraint(constraint)
  w.system.AddStepListener(new j.VehicleConstraintStepListener(constraint))
  const wc = j.castObject(constraint.GetController(), j.WheeledVehicleController)
  let map = vehicles.get(w)
  if (!map) vehicles.set(w, (map = new Map()))
  map.set(profile.id, { constraint, controller: wc, profile, wheelCount: t.wheels, restLength: longMax, steerDeg: 0 })
  return { id: profile.id, topSpeedMps: profile.topSpeedMps }
}

const wheeledOf = (world: PhysicsWorld, vehicle: WheeledHandle): { w: WorldInternals; v: Wheeled } => {
  const w = internals(world)
  const v = vehicles.get(w)?.get(vehicle.id)
  if (!v) throw new PhysicsError('BAD_ARGUMENT', `unknown vehicle ${vehicle.id}`)
  return { w, v }
}

/** Read our `VehicleState` back from the controller. */
export const readWheeled = (world: PhysicsWorld, vehicle: WheeledHandle): VehicleState => {
  const { v } = wheeledOf(world, vehicle)
  const body = v.constraint.GetVehicleBody()
  const p = body.GetPosition()
  const q = body.GetRotation()
  const vel = body.GetLinearVelocity()
  const fwd = q.RotateAxisZ()
  const comp: number[] = []
  for (let i = 0; i < v.wheelCount; i++) comp.push(Math.max(0, v.restLength - v.constraint.GetWheel(i).GetSuspensionLength()))
  const engine = v.controller.GetEngine()
  return {
    position: [p.GetX(), p.GetY(), p.GetZ()],
    rotation: [q.GetX(), q.GetY(), q.GetZ(), q.GetW()],
    velocity: [vel.GetX(), vel.GetY(), vel.GetZ()],
    speedMps: vel.GetX() * fwd.GetX() + vel.GetY() * fwd.GetY() + vel.GetZ() * fwd.GetZ(),
    steerAngleDeg: v.steerDeg,
    suspensionCompressionM: comp,
    rpm: engine.GetCurrentRPM(),
    gear: v.controller.GetTransmission().GetCurrentGear(),
  }
}

// spec: CITY-AVATAR-R009.3
/** Write our input to the controller for one substep and read back our state. The step of the world applies it. */
export const stepWheeled = (world: PhysicsWorld, vehicle: WheeledHandle, input: VehicleInput, _dt: number): VehicleState => {
  const { v } = wheeledOf(world, vehicle)
  const speed = readWheeled(world, vehicle).speedMps
  const angle = steerAngleDeg(speed, vehicle.topSpeedMps)
  v.steerDeg = input.steer * angle
  v.controller.SetDriverInput(input.throttle, (input.steer * angle) / 35, input.brake, input.handbrake ? 1 : 0)
  return readWheeled(world, vehicle)
}
