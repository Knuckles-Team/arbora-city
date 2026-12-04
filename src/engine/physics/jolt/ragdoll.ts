/**
 * @file ragdoll.ts
 * @description One engine `Ragdoll` of 11 bodies (CITY-AVATAR-R024): pelvis,
 * chest, head, two upper arms, two forearms, two thighs and two shins, joined
 * by swing-twist constraints (neck 40, spine 25, shoulder 90, hip 80 degrees)
 * and hinges (elbow 0 to 140, knee 0 to 130 degrees). The avatar stands facing
 * +z; elbows and knees bend the way a person's do.
 */
import { PI, dcos, dsin } from '../../arch/detmath'
import { LAYERS } from '../layers'
import type { BodyState, ShapeId, Vec3 } from '../types'
import type { JoltModule } from './factory'
import { objectLayerOf } from './layers'
import { PhysicsError, internals, type WorldInternals } from './world'
import type { PhysicsWorld } from '../types'

type Jolt = JoltModule

/** Bodies in one ragdoll. */
export const RAGDOLL_BONES = 11

/** The joint limits of the row, in degrees. */
export const RAGDOLL_LIMITS_DEG = {
  neck: 40,
  spine: 25,
  shoulder: 90,
  elbow: [0, 140],
  hip: 80,
  knee: [0, 130],
} as const

/** The bones, in body order. `joint` names the limit that joins a bone to its parent. */
export const RAGDOLL_LAYOUT = [
  { name: 'pelvis', parent: -1, joint: 'root', massKg: 12 },
  { name: 'chest', parent: 0, joint: 'spine', massKg: 18 },
  { name: 'head', parent: 1, joint: 'neck', massKg: 5 },
  { name: 'upperArmL', parent: 1, joint: 'shoulder', massKg: 2.5 },
  { name: 'forearmL', parent: 3, joint: 'elbow', massKg: 1.5 },
  { name: 'upperArmR', parent: 1, joint: 'shoulder', massKg: 2.5 },
  { name: 'forearmR', parent: 5, joint: 'elbow', massKg: 1.5 },
  { name: 'thighL', parent: 0, joint: 'hip', massKg: 8 },
  { name: 'shinL', parent: 7, joint: 'knee', massKg: 4 },
  { name: 'thighR', parent: 0, joint: 'hip', massKg: 8 },
  { name: 'shinR', parent: 9, joint: 'knee', massKg: 4 },
] as const

type ShapeSpec = { kind: 'box'; half: Vec3 } | { kind: 'capsule'; halfHeight: number; radius: number } | { kind: 'sphere'; radius: number }
/** Rest-pose centre of each bone above the feet, the joint anchor to its parent and its shape. */
const REST: ReadonlyArray<{ center: Vec3; anchor: Vec3; shape: ShapeSpec }> = [
  { center: [0, 0.95, 0], anchor: [0, 0.95, 0], shape: { kind: 'box', half: [0.16, 0.09, 0.1] } },
  { center: [0, 1.25, 0], anchor: [0, 1.05, 0], shape: { kind: 'box', half: [0.18, 0.2, 0.1] } },
  { center: [0, 1.62, 0], anchor: [0, 1.48, 0], shape: { kind: 'sphere', radius: 0.11 } },
  { center: [0.24, 1.25, 0], anchor: [0.24, 1.4, 0], shape: { kind: 'capsule', halfHeight: 0.1, radius: 0.045 } },
  { center: [0.24, 0.95, 0], anchor: [0.24, 1.1, 0], shape: { kind: 'capsule', halfHeight: 0.1, radius: 0.04 } },
  { center: [-0.24, 1.25, 0], anchor: [-0.24, 1.4, 0], shape: { kind: 'capsule', halfHeight: 0.1, radius: 0.045 } },
  { center: [-0.24, 0.95, 0], anchor: [-0.24, 1.1, 0], shape: { kind: 'capsule', halfHeight: 0.1, radius: 0.04 } },
  { center: [0.1, 0.68, 0], anchor: [0.1, 0.9, 0], shape: { kind: 'capsule', halfHeight: 0.15, radius: 0.07 } },
  { center: [0.1, 0.23, 0], anchor: [0.1, 0.46, 0], shape: { kind: 'capsule', halfHeight: 0.15, radius: 0.06 } },
  { center: [-0.1, 0.68, 0], anchor: [-0.1, 0.9, 0], shape: { kind: 'capsule', halfHeight: 0.15, radius: 0.07 } },
  { center: [-0.1, 0.23, 0], anchor: [-0.1, 0.46, 0], shape: { kind: 'capsule', halfHeight: 0.15, radius: 0.06 } },
]

/** Solver passes for ragdoll bodies and joints, above the world default of 10 and 2. */
const SOLVER_VELOCITY_STEPS = 40
const SOLVER_POSITION_STEPS = 10
/** While a ragdoll is in the world each step splits into this many collision steps, so a blow cannot carry a joint far past its limit. */
export const RAGDOLL_COLLISION_STEPS = 8

/** One ragdoll in a world, by our id. */
export interface RagdollHandle {
  readonly id: ShapeId
}

interface Built {
  readonly ragdoll: InstanceType<Jolt['Ragdoll']>
  /** The packed engine id of each bone: the engine hands out one reused id object, so the number is kept. */
  readonly bodyIds: number[]
  readonly bodies: WorldInternals['bodies']
}
const built = new WeakMap<WorldInternals, Map<ShapeId, Built>>()

const rad = (deg: number): number => (deg * PI) / 180

const constraintFor = (j: Jolt, bone: number, joint: string): InstanceType<Jolt['TwoBodyConstraintSettings']> => {
  const rest = REST[bone] as (typeof REST)[number]
  const at = new j.RVec3(rest.anchor[0], rest.anchor[1], rest.anchor[2])
  const axis = new j.Vec3(0, 1, 0)
  const plane = new j.Vec3(1, 0, 0)
  if (joint === 'elbow' || joint === 'knee') {
    const s = new j.HingeConstraintSettings()
    s.mSpace = j.EConstraintSpace_WorldSpace
    s.mPoint1 = at
    s.mPoint2 = at
    // The hinge axis is across the body; the elbow folds forward (+z), the knee backward.
    const across = new j.Vec3(joint === 'elbow' ? -1 : 1, 0, 0)
    s.mHingeAxis1 = across
    s.mHingeAxis2 = across
    const normal = new j.Vec3(0, -1, 0)
    s.mNormalAxis1 = normal
    s.mNormalAxis2 = normal
    const [lo, hi] = joint === 'elbow' ? RAGDOLL_LIMITS_DEG.elbow : RAGDOLL_LIMITS_DEG.knee
    s.mLimitsMin = rad(lo)
    s.mLimitsMax = rad(hi)
    return s
  }
  const limit = RAGDOLL_LIMITS_DEG[joint as 'neck' | 'spine' | 'shoulder' | 'hip']
  const s = new j.SwingTwistConstraintSettings()
  s.mSpace = j.EConstraintSpace_WorldSpace
  s.mPosition1 = at
  s.mPosition2 = at
  s.mTwistAxis1 = axis
  s.mTwistAxis2 = axis
  s.mPlaneAxis1 = plane
  s.mPlaneAxis2 = plane
  s.mSwingType = j.ESwingType_Cone
  s.mNormalHalfConeAngle = rad(limit)
  s.mPlaneHalfConeAngle = rad(limit)
  s.mTwistMinAngle = -rad(limit)
  s.mTwistMaxAngle = rad(limit)
  return s
}

// spec: CITY-AVATAR-R024
/** Build and add one ragdoll standing with its feet at `feet`, facing `yaw` radians about the vertical axis. */
export const createRagdoll = (world: PhysicsWorld, id: ShapeId, feet: Vec3, yaw = 0): RagdollHandle => {
  const w = internals(world)
  const j = w.jolt
  if (built.get(w)?.has(id)) throw new PhysicsError('BAD_ARGUMENT', `duplicate ragdoll ${id}`)
  const skeleton = new j.Skeleton()
  for (const bone of RAGDOLL_LAYOUT) skeleton.AddJoint(new j.JPHString(bone.name, bone.name.length), bone.parent)
  const settings = new j.RagdollSettings()
  settings.mSkeleton = skeleton
  const filter = new j.GroupFilterTable(RAGDOLL_BONES)
  const sin = dsin(yaw)
  const cos = dcos(yaw)
  const rot = new j.Quat(0, dsin(yaw / 2), 0, dcos(yaw / 2))
  const parts = settings.mParts
  parts.resize(RAGDOLL_BONES)
  RAGDOLL_LAYOUT.forEach((bone, i) => {
    const rest = REST[i] as (typeof REST)[number]
    const part = parts.at(i)
    const shape =
      rest.shape.kind === 'box'
        ? new j.BoxShape(new j.Vec3(rest.shape.half[0], rest.shape.half[1], rest.shape.half[2]))
        : rest.shape.kind === 'capsule'
          ? new j.CapsuleShape(rest.shape.halfHeight, rest.shape.radius)
          : new j.SphereShape(rest.shape.radius)
    part.SetShape(shape)
    // The rest pose is rotated by the yaw about the feet, so constraint anchors (world space) rotate with it.
    const cx = rest.center[0] * cos + rest.center[2] * sin
    const cz = -rest.center[0] * sin + rest.center[2] * cos
    part.mPosition = new j.RVec3(feet[0] + cx, feet[1] + rest.center[1], feet[2] + cz)
    part.mRotation = rot
    part.mObjectLayer = objectLayerOf(LAYERS.avatar)
    part.mMotionType = j.EMotionType_Dynamic
    part.mOverrideMassProperties = j.EOverrideMassProperties_CalculateInertia
    part.mMassPropertiesOverride.mMass = bone.massKg
    part.mLinearDamping = 0.05
    part.mAngularDamping = 0.2
    part.mAllowSleeping = false
    // Limits hold under a blow: more solver passes for these bodies and their joints.
    part.mNumVelocityStepsOverride = SOLVER_VELOCITY_STEPS
    part.mNumPositionStepsOverride = SOLVER_POSITION_STEPS
    part.mCollisionGroup.SetGroupFilter(filter)
    part.mCollisionGroup.SetGroupID(1)
    part.mCollisionGroup.SetSubGroupID(i)
    if (bone.parent >= 0) {
      const c = constraintFor(j, i, bone.joint)
      rotateAnchors(j, c, bone.joint, feet, rest.anchor, yaw)
      c.mNumVelocityStepsOverride = SOLVER_VELOCITY_STEPS
      c.mNumPositionStepsOverride = SOLVER_POSITION_STEPS
      part.mToParent = c
    }
  })
  settings.Stabilize()
  settings.DisableParentChildCollisions()
  settings.CalculateBodyIndexToConstraintIndex()
  settings.CalculateConstraintIndexToBodyIdxPair()
  const ragdoll = settings.CreateRagdoll(1, id, w.system)
  ragdoll.AddToPhysicsSystem(j.EActivation_Activate)
  const bodyIds: Built['bodyIds'] = []
  for (let i = 0; i < RAGDOLL_BONES; i++) bodyIds.push(ragdoll.GetBodyID(i).GetIndexAndSequenceNumber())
  let map = built.get(w)
  if (!map) built.set(w, (map = new Map()))
  map.set(id, { ragdoll, bodyIds, bodies: w.bodies })
  w.collisionSteps = RAGDOLL_COLLISION_STEPS
  return { id }
}

/** Move a joint's world-space anchor and axes from the standing frame to the avatar's yaw and place. */
const rotateAnchors = (j: Jolt, c: InstanceType<Jolt['TwoBodyConstraintSettings']>, joint: string, feet: Vec3, anchor: Vec3, yaw: number): void => {
  const sin = dsin(yaw)
  const cos = dcos(yaw)
  const ax = feet[0] + anchor[0] * cos + anchor[2] * sin
  const az = feet[2] - anchor[0] * sin + anchor[2] * cos
  const at = new j.RVec3(ax, feet[1] + anchor[1], az)
  const turn = (x: number, y: number, z: number) => new j.Vec3(x * cos + z * sin, y, -x * sin + z * cos)
  if (joint === 'elbow' || joint === 'knee') {
    const s = j.castObject(c, j.HingeConstraintSettings)
    s.mPoint1 = at
    s.mPoint2 = at
    const across = turn(joint === 'elbow' ? -1 : 1, 0, 0)
    s.mHingeAxis1 = across
    s.mHingeAxis2 = across
    const normal = turn(0, -1, 0)
    s.mNormalAxis1 = normal
    s.mNormalAxis2 = normal
  } else {
    const s = j.castObject(c, j.SwingTwistConstraintSettings)
    s.mPosition1 = at
    s.mPosition2 = at
    const plane = turn(1, 0, 0)
    s.mPlaneAxis1 = plane
    s.mPlaneAxis2 = plane
  }
}

const builtOf = (world: PhysicsWorld, handle: RagdollHandle): Built => {
  const b = built.get(internals(world))?.get(handle.id)
  if (!b) throw new PhysicsError('BAD_ARGUMENT', `unknown ragdoll ${handle.id}`)
  return b
}

/** The state of each of the 11 bones, in body order. */
export const ragdollBones = (world: PhysicsWorld, handle: RagdollHandle): BodyState[] => {
  const b = builtOf(world, handle)
  const j = internals(world).jolt
  return b.bodyIds.map((packed) => {
    const bid = new j.BodyID(packed)
    const p = b.bodies.GetPosition(bid)
    const q = b.bodies.GetRotation(bid)
    const v = b.bodies.GetLinearVelocity(bid)
    j.destroy(bid)
    return { position: [p.GetX(), p.GetY(), p.GetZ()], rotation: [q.GetX(), q.GetY(), q.GetZ(), q.GetW()], velocity: [v.GetX(), v.GetY(), v.GetZ()] }
  })
}

/** Give one bone an impulse in newton seconds. */
export const applyRagdollImpulse = (world: PhysicsWorld, handle: RagdollHandle, bone: number, impulse: Vec3): void => {
  const b = builtOf(world, handle)
  const packed = b.bodyIds[bone]
  if (packed === undefined) throw new PhysicsError('BAD_ARGUMENT', `bone ${bone} out of range`)
  const j = internals(world).jolt
  const bid = new j.BodyID(packed)
  const v = new j.Vec3(impulse[0], impulse[1], impulse[2])
  b.bodies.AddImpulse(bid, v)
  j.destroy(v)
  j.destroy(bid)
}

/** Remove one ragdoll from its world and free it. */
export const removeRagdoll = (world: PhysicsWorld, handle: RagdollHandle): void => {
  const w = internals(world)
  const b = builtOf(world, handle)
  b.ragdoll.RemoveFromPhysicsSystem()
  w.jolt.destroy(b.ragdoll)
  built.get(w)?.delete(handle.id)
  if (!built.get(w)?.size) w.collisionSteps = 1
}
