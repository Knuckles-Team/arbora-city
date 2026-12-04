/**
 * @file character.ts
 * @description The character controller is the engine's virtual character
 * (CITY-AVATAR-R009.2): one `CharacterVirtual` per walker, a capsule of radius
 * 0.3 m and height 1.8 m, a 40 degree slope limit, 0.35 m stairs and 0.2 m
 * stick-to-floor.
 */
import { CHARACTER } from '../constants'
import { LAYERS } from '../layers'
import type { CharacterHandle, CharacterState, PhysicsWorld, ShapeId, Vec3 } from '../types'
import type { JoltModule } from './factory'
import { objectLayerOf } from './layers'
import { PhysicsError, internals, type WorldInternals } from './world'

type Jolt = JoltModule
interface Walker {
  readonly character: InstanceType<Jolt['CharacterVirtual']>
  readonly update: InstanceType<Jolt['ExtendedUpdateSettings']>
  readonly broad: InstanceType<Jolt['DefaultBroadPhaseLayerFilter']>
  readonly object: InstanceType<Jolt['DefaultObjectLayerFilter']>
  readonly body: InstanceType<Jolt['BodyFilter']>
  readonly shape: InstanceType<Jolt['ShapeFilter']>
  readonly velocity: InstanceType<Jolt['Vec3']>
  readonly gravity: InstanceType<Jolt['Vec3']>
  heightM: number
}
const walkers = new WeakMap<WorldInternals, Map<ShapeId, Walker>>()

const walkerOf = (world: PhysicsWorld, character: CharacterHandle): { w: WorldInternals; walker: Walker } => {
  const w = internals(world)
  const walker = walkers.get(w)?.get(character.id)
  if (!walker) throw new PhysicsError('BAD_ARGUMENT', `unknown character ${character.id}`)
  return { w, walker }
}

/** Add one walker with its feet at `position`. */
export const createCharacter = (world: PhysicsWorld, id: ShapeId, position: Vec3): CharacterHandle => {
  const w = internals(world)
  const j = w.jolt
  const half = (CHARACTER.heightM - 2 * CHARACTER.radiusM) / 2
  const shape = new j.CapsuleShapeSettings(half, CHARACTER.radiusM)
  const offset = new j.Vec3(0, half + CHARACTER.radiusM, 0)
  const layer = objectLayerOf(LAYERS.avatar)
  const settings = new j.CharacterVirtualSettings()
  settings.mShape = new j.RotatedTranslatedShapeSettings(offset, new j.Quat(0, 0, 0, 1), shape).Create().Get()
  settings.mMaxSlopeAngle = (CHARACTER.maxSlopeDeg * Math.PI) / 180
  settings.mUp = new j.Vec3(0, 1, 0)
  settings.mSupportingVolume = new j.Plane(new j.Vec3(0, 1, 0), -CHARACTER.radiusM)
  settings.mInnerBodyShape = settings.mShape
  settings.mInnerBodyLayer = layer
  settings.mMass = 70
  const pos = new j.RVec3(position[0], position[1], position[2])
  const character = new j.CharacterVirtual(settings, pos, new j.Quat(0, 0, 0, 1), w.system)
  j.destroy(pos)
  j.destroy(settings)

  const update = new j.ExtendedUpdateSettings()
  update.mStickToFloorStepDown = new j.Vec3(0, -CHARACTER.stickToFloorM, 0)
  update.mWalkStairsStepUp = new j.Vec3(0, CHARACTER.stepUpM, 0)
  const walker: Walker = {
    character,
    update,
    broad: new j.DefaultBroadPhaseLayerFilter(w.ji.GetObjectVsBroadPhaseLayerFilter(), layer),
    object: new j.DefaultObjectLayerFilter(w.ji.GetObjectLayerPairFilter(), layer),
    body: new j.BodyFilter(),
    shape: new j.ShapeFilter(),
    velocity: new j.Vec3(0, 0, 0),
    gravity: new j.Vec3(0, 0, 0),
    heightM: CHARACTER.heightM,
  }
  let map = walkers.get(w)
  if (!map) walkers.set(w, (map = new Map()))
  map.set(id, walker)

  // The inner body is how sensors and contacts see the walker, under the walker's own id.
  const inner = w.system.GetBodyLockInterfaceNoLock().TryGetBody(character.GetInnerBodyID())
  inner.SetUserData(id)
  w.registerBody({ id, body: inner, layer: LAYERS.avatar, mask: 0, chunkId: undefined, sensor: false }, character.GetInnerBodyID().GetIndexAndSequenceNumber())
  return { id }
}

// spec: CITY-AVATAR-R009.2
/**
 * Move one walker by `velocity` (m/s, its own intent) for `dt` seconds. On the ground the walker also takes the
 * velocity of what it stands on; in the air it keeps its vertical speed and falls under the world gravity.
 */
export const moveCharacter = (world: PhysicsWorld, character: CharacterHandle, velocity: Vec3, dt: number): CharacterState => {
  const { w, walker } = walkerOf(world, character)
  const j = w.jolt
  const c = walker.character
  const g = w.system.GetGravity()
  walker.gravity.Set(g.GetX(), g.GetY(), g.GetZ())
  const supported = c.GetGroundState() === j.EGroundState_OnGround
  const current = c.GetLinearVelocity()
  if (supported) {
    const ground = c.GetGroundVelocity()
    walker.velocity.Set(ground.GetX() + velocity[0], ground.GetY() + velocity[1], ground.GetZ() + velocity[2])
  } else {
    walker.velocity.Set(velocity[0], current.GetY() + g.GetY() * dt + velocity[1], velocity[2])
  }
  c.SetLinearVelocity(walker.velocity)
  c.ExtendedUpdate(dt, walker.gravity, walker.update, walker.broad, walker.object, walker.body, walker.shape, w.ji.GetTempAllocator())
  const p = c.GetPosition()
  const n = c.GetGroundNormal()
  const v = c.GetLinearVelocity()
  const grounded = c.GetGroundState() === j.EGroundState_OnGround
  return {
    position: [p.GetX(), p.GetY(), p.GetZ()],
    grounded,
    groundNormal: grounded ? [n.GetX(), n.GetY(), n.GetZ()] : [0, 1, 0],
    velocity: [v.GetX(), v.GetY(), v.GetZ()],
  }
}

/** Remove a walker and free its engine objects. */
export const destroyCharacter = (world: PhysicsWorld, character: CharacterHandle): void => {
  const { w, walker } = walkerOf(world, character)
  const record = w.records.get(character.id)
  if (record) w.unregisterBody(record)
  w.records.delete(character.id)
  w.jolt.destroy(walker.character)
  walkers.get(w)?.delete(character.id)
}
