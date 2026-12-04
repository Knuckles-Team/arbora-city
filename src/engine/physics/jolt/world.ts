/**
 * @file world.ts
 * @description One collision world per active frame over one Jolt
 * `PhysicsSystem` (CITY-AVATAR-R009.1). This is the only file that builds the
 * system; everything it returns is in our own types. A handle into engine
 * memory never leaves this folder.
 */
import { dcos, dsin } from '../../arch/detmath'
import type { UpstreamInstance } from '../../arch/wasm'
import { toPhysicsGrid } from '../terrain'
import { ContactBuffer, DEFAULT_MASKS, IgnoreTable, LAYERS, layersCollide } from '../layers'
import type {
  Aabb,
  BodyDesc,
  BodyState,
  ChunkStatics,
  ContactEvent,
  Hit,
  OverlapShape,
  PhysicsSettings,
  PhysicsWorld,
  Pose,
  ShapeId,
  Vec3,
} from '../types'
import type { JoltModule } from './factory'
import { makeLayerTables, objectLayerOf } from './layers'

/** Typed refusals of the physics layer. */
export class PhysicsError extends Error {
  readonly code: 'FRAME_LIMIT' | 'PHYSICS_UNAVAILABLE' | 'BAD_ARGUMENT'
  constructor(code: PhysicsError['code'], message?: string) {
    super(message ? `${code}: ${message}` : code)
    this.code = code
    this.name = 'PhysicsError'
  }
}

/** At most this many worlds exist: the site frame and three vessel frames (CITY-ARCH-R003). */
export const MAX_FRAMES = 4

type Jolt = JoltModule
let jolt: Jolt | undefined

/** Bind the started engine. The simulation worker calls this after `loadUpstream('jolt')` resolves. */
export const bindJolt = (instance: UpstreamInstance): void => {
  jolt = instance.handle as Jolt
}

/** Forget the engine and every world (tests and a refused restart). */
export const unbindJolt = (): void => {
  jolt = undefined
  for (const world of [...worlds.values()]) world.dispose()
}

/** The bound engine, or `PHYSICS_UNAVAILABLE`. Other adapter files read it through here. */
export const joltOrRefuse = (): Jolt => {
  if (!jolt) throw new PhysicsError('PHYSICS_UNAVAILABLE')
  return jolt
}

interface BodyRecord {
  readonly id: ShapeId
  readonly body: InstanceType<Jolt['Body']>
  readonly layer: number
  mask: number
  readonly chunkId: number | undefined
  /** True for a trigger sensor. */
  readonly sensor: boolean
}

/** What the other adapter files need from one world. Never leaves `src/engine/physics/jolt/`. */
export interface WorldInternals {
  readonly jolt: Jolt
  readonly frameId: number
  readonly ji: InstanceType<Jolt['JoltInterface']>
  readonly system: InstanceType<Jolt['PhysicsSystem']>
  readonly bodies: InstanceType<Jolt['BodyInterface']>
  readonly records: Map<ShapeId, BodyRecord>
  readonly contacts: ContactBuffer
  readonly ignore: IgnoreTable
  readonly filters: WorldFilters
  /** Sensor contacts in arrival order: `[sensorId, otherId, entered]`. */
  readonly sensorEvents: Array<[ShapeId, ShapeId, boolean]>
  /** Collision steps per `Step`: 1, or the ragdoll count while a ragdoll is in the world (CITY-AVATAR-R024). */
  collisionSteps: number
  /** Create and add one body; the body owns the shape from here on. */
  createBody(
    id: ShapeId,
    shape: InstanceType<Jolt['Shape']>,
    position: Vec3,
    rotation: readonly [number, number, number, number],
    motion: 'dynamic' | 'kinematic' | 'static',
    layer: number,
    mass: number | undefined,
    chunkId: number | undefined,
    sensor: boolean,
    extra?: { restitution?: number; velocity?: Vec3; mask?: number },
  ): BodyRecord
  registerBody(record: BodyRecord, index: number): void
  /** Drop the lookups of one body that leaves the world (its record stays the caller's to delete). */
  unregisterBody(record: BodyRecord): void
  idOfBody(bodyPtr: number): ShapeId | undefined
}

/** Filters that let a query act as one of our layers. */
export interface WorldFilters {
  readonly broad: InstanceType<Jolt['DefaultBroadPhaseLayerFilter']>
  readonly object: InstanceType<Jolt['DefaultObjectLayerFilter']>
  readonly body: InstanceType<Jolt['BodyFilter']>
  readonly shape: InstanceType<Jolt['ShapeFilter']>
}

export type { BodyRecord }
const worlds = new Map<number, PhysicsWorldImpl>()
const internalsOf = new WeakMap<object, WorldInternals>()

/** The adapter-private view of a world made by `createPhysicsWorld`. */
export const internals = (world: PhysicsWorld): WorldInternals => {
  const found = internalsOf.get(world)
  if (!found) throw new PhysicsError('BAD_ARGUMENT', 'not a world of this adapter')
  return found
}

const v3 = (j: Jolt, v: Vec3) => new j.Vec3(v[0], v[1], v[2])

class PhysicsWorldImpl implements PhysicsWorld, WorldInternals {
  readonly jolt: Jolt
  readonly frameId: number
  readonly ji: InstanceType<Jolt['JoltInterface']>
  readonly system: InstanceType<Jolt['PhysicsSystem']>
  readonly bodies: InstanceType<Jolt['BodyInterface']>
  readonly records = new Map<ShapeId, BodyRecord>()
  readonly contacts = new ContactBuffer()
  collisionSteps = 1
  readonly ignore = new IgnoreTable()
  readonly filters: WorldFilters
  readonly sensorEvents: Array<[ShapeId, ShapeId, boolean]> = []
  private readonly byIndex = new Map<number, ShapeId>()
  /** Record of each body by its engine pointer: a contact callback resolves a body without crossing into the engine. */
  private readonly byPtr = new Map<number, BodyRecord>()
  private readonly chunks = new Map<number, ShapeId[]>()
  private readonly listener: InstanceType<Jolt['ContactListenerJS']>
  private readonly settings: InstanceType<Jolt['JoltSettings']>
  private readonly tmpRay: InstanceType<Jolt['RRayCast']>
  private readonly raySettings: InstanceType<Jolt['RayCastSettings']>
  private readonly rayCollector: InstanceType<Jolt['CastRayClosestHitCollisionCollector']>
  private disposed = false

  constructor(j: Jolt, frameId: number, settings: PhysicsSettings) {
    this.jolt = j
    this.frameId = frameId
    const tables = makeLayerTables(j)
    this.settings = new j.JoltSettings()
    this.settings.mMaxBodies = settings.maxBodies
    this.settings.mMaxBodyPairs = settings.maxBodyPairs
    this.settings.mMaxContactConstraints = settings.maxContactConstraints
    // No job threads: the step runs on the calling thread.
    this.settings.mMaxWorkerThreads = 0
    this.settings.mObjectLayerPairFilter = tables.pairs
    this.settings.mBroadPhaseLayerInterface = tables.broad
    this.settings.mObjectVsBroadPhaseLayerFilter = tables.vsBroad
    this.ji = new j.JoltInterface(this.settings)
    this.system = this.ji.GetPhysicsSystem()
    this.bodies = this.system.GetBodyInterface()
    const asLayer = objectLayerOf(LAYERS.prop)
    this.filters = {
      broad: new j.DefaultBroadPhaseLayerFilter(this.ji.GetObjectVsBroadPhaseLayerFilter(), asLayer),
      object: new j.DefaultObjectLayerFilter(this.ji.GetObjectLayerPairFilter(), asLayer),
      body: new j.BodyFilter(),
      shape: new j.ShapeFilter(),
    }
    this.tmpRay = new j.RRayCast()
    this.raySettings = new j.RayCastSettings()
    this.rayCollector = new j.CastRayClosestHitCollisionCollector()

    this.listener = new j.ContactListenerJS()
    this.listener.OnContactValidate = (b1: number, b2: number) => {
      const a = this.recordOf(b1)
      const b = this.recordOf(b2)
      if (a && b && !a.sensor && !b.sensor) {
        if (!layersCollide(a.layer, a.mask, b.layer, b.mask) || this.ignore.has(a.id, b.id)) {
          return j.ValidateResult_RejectAllContactsForThisBodyPair
        }
      }
      return j.ValidateResult_AcceptAllContactsForThisBodyPair
    }
    this.listener.OnContactAdded = (b1: number, b2: number, manifold: number) => this.onAdded(b1, b2, manifold)
    this.listener.OnContactPersisted = () => {}
    this.listener.OnContactRemoved = (pair: number) => this.onRemoved(pair)
    this.system.SetContactListener(this.listener)
    this.system.SetGravity(new j.Vec3(0, -9.81, 0))
  }

  // -- engine callbacks: they only record; handlers run after the step (CITY-AVATAR-R022) --

  private recordOf(bodyPtr: number): BodyRecord | undefined {
    return this.byPtr.get(bodyPtr)
  }

  idOfBody(bodyPtr: number): ShapeId | undefined {
    return this.recordOf(bodyPtr)?.id
  }

  private onAdded(b1: number, b2: number, manifoldPtr: number): void {
    const a = this.recordOf(b1)
    const b = this.recordOf(b2)
    if (!a || !b) return
    if (a.sensor || b.sensor) {
      const [sensor, other] = a.sensor ? [a, b] : [b, a]
      this.sensorEvents.push([sensor.id, other.id, true])
      return
    }
    const j = this.jolt
    const m = j.wrapPointer(manifoldPtr, j.ContactManifold)
    const n = m.mWorldSpaceNormal
    const p = m.GetWorldSpaceContactPointOn1(0)
    const va = a.body.GetLinearVelocity()
    const vb = b.body.GetLinearVelocity()
    const closing = (va.GetX() - vb.GetX()) * n.GetX() + (va.GetY() - vb.GetY()) * n.GetY() + (va.GetZ() - vb.GetZ()) * n.GetZ()
    const ma = a.body.GetMotionType() === j.EMotionType_Dynamic ? 1 / a.body.GetMotionProperties().GetInverseMass() : Infinity
    const mb = b.body.GetMotionType() === j.EMotionType_Dynamic ? 1 / b.body.GetMotionProperties().GetInverseMass() : Infinity
    const reduced = ma === Infinity ? mb : mb === Infinity ? ma : (ma * mb) / (ma + mb)
    const [lo, hi] = a.id < b.id ? [a, b] : [b, a]
    const ev: ContactEvent = {
      a: lo.id,
      b: hi.id,
      point: [p.GetX(), p.GetY(), p.GetZ()],
      normal: [n.GetX(), n.GetY(), n.GetZ()],
      impulse: Number.isFinite(reduced) ? Math.abs(closing) * reduced : 0,
    }
    this.contacts.add(ev)
  }

  private onRemoved(pairPtr: number): void {
    const j = this.jolt
    const pair = j.wrapPointer(pairPtr, j.SubShapeIDPair)
    const a = this.byIndex.get(pair.GetBody1ID().GetIndexAndSequenceNumber())
    const b = this.byIndex.get(pair.GetBody2ID().GetIndexAndSequenceNumber())
    if (a === undefined || b === undefined) return
    const ra = this.records.get(a)
    const rb = this.records.get(b)
    if (!ra || !rb) return
    if (ra.sensor) this.sensorEvents.push([a, b, false])
    else if (rb.sensor) this.sensorEvents.push([b, a, false])
  }

  registerBody(record: BodyRecord, index: number): void {
    this.records.set(record.id, record)
    this.byIndex.set(index, record.id)
    this.byPtr.set(this.jolt.getPointer(record.body), record)
  }

  unregisterBody(record: BodyRecord): void {
    this.byPtr.delete(this.jolt.getPointer(record.body))
  }

  // -- CollisionWorld --

  query(aabb: Aabb): ShapeId[] {
    const j = this.jolt
    const box = new j.AABox(v3(j, aabb.min), v3(j, aabb.max))
    const collector = new j.CollideShapeBodyCollectorJS()
    const found = new Set<ShapeId>()
    collector.Reset = () => {}
    collector.AddHit = (ptr: number) => {
      const id = this.byIndex.get(j.wrapPointer(ptr, j.BodyID).GetIndexAndSequenceNumber())
      const rec = id === undefined ? undefined : this.records.get(id)
      if (rec && !rec.sensor) found.add(rec.id)
    }
    this.system.GetBroadPhaseQuery().CollideAABox(box, collector, this.filters.broad, this.filters.object)
    j.destroy(collector)
    j.destroy(box)
    return [...found].sort((x, y) => x - y)
  }

  raycast(origin: Vec3, dir: Vec3, maxDist: number): Hit | undefined {
    const j = this.jolt
    const o = new j.RVec3(origin[0], origin[1], origin[2])
    const d = new j.Vec3(dir[0] * maxDist, dir[1] * maxDist, dir[2] * maxDist)
    this.tmpRay.mOrigin = o
    this.tmpRay.mDirection = d
    this.rayCollector.Reset()
    this.system.GetNarrowPhaseQuery().CastRay(this.tmpRay, this.raySettings, this.rayCollector, this.filters.broad, this.filters.object, this.filters.body, this.filters.shape)
    j.destroy(o)
    j.destroy(d)
    if (!this.rayCollector.HadHit()) return undefined
    const hit = this.rayCollector.mHit
    const id = this.byIndex.get(hit.mBodyID.GetIndexAndSequenceNumber())
    if (id === undefined) return undefined
    const distance = hit.mFraction * maxDist
    const point: Vec3 = [origin[0] + dir[0] * distance, origin[1] + dir[1] * distance, origin[2] + dir[2] * distance]
    const lock = this.system.GetBodyLockInterfaceNoLock()
    const body = lock.TryGetBody(hit.mBodyID)
    const pp = new j.RVec3(point[0], point[1], point[2])
    const n = body.GetWorldSpaceSurfaceNormal(hit.mSubShapeID2, pp)
    j.destroy(pp)
    return { id, point, normal: [n.GetX(), n.GetY(), n.GetZ()], distance }
  }

  overlap(shape: OverlapShape): Hit[] {
    const j = this.jolt
    const probe = shape.kind === 'sphere' ? new j.SphereShape(shape.radius) : new j.BoxShape(v3(j, shape.halfExtents))
    const c = shape.center
    const base = new j.RVec3(c[0], c[1], c[2])
    const xf = j.RMat44.prototype.sTranslation(base)
    const scale = new j.Vec3(1, 1, 1)
    const settings = new j.CollideShapeSettings()
    const collector = new j.CollideShapeAllHitCollisionCollector()
    this.system.GetNarrowPhaseQuery().CollideShape(probe, scale, xf, settings, base, collector, this.filters.broad, this.filters.object, this.filters.body, this.filters.shape)
    const out = new Map<ShapeId, Hit>()
    const hits = collector.mHits
    for (let i = 0; i < hits.size(); i++) {
      const h = hits.at(i)
      const id = this.byIndex.get(h.mBodyID2.GetIndexAndSequenceNumber())
      if (id === undefined || out.has(id)) continue
      const p = h.mContactPointOn2
      const axis = h.mPenetrationAxis
      const len = Math.sqrt(axis.GetX() * axis.GetX() + axis.GetY() * axis.GetY() + axis.GetZ() * axis.GetZ()) || 1
      out.set(id, { id, point: [p.GetX(), p.GetY(), p.GetZ()], normal: [-axis.GetX() / len, -axis.GetY() / len, -axis.GetZ() / len], distance: 0 })
    }
    j.destroy(collector)
    j.destroy(settings)
    j.destroy(scale)
    j.destroy(base)
    j.destroy(probe)
    return [...out.values()].sort((x, y) => x.id - y.id)
  }

  setTransform(id: ShapeId, pose: Pose): void {
    const rec = this.records.get(id)
    if (!rec) throw new PhysicsError('BAD_ARGUMENT', `unknown body ${id}`)
    const j = this.jolt
    const p = new j.RVec3(pose.position[0], pose.position[1], pose.position[2])
    const q = new j.Quat(pose.rotation[0], pose.rotation[1], pose.rotation[2], pose.rotation[3])
    this.bodies.SetPositionAndRotation(rec.body.GetID(), p, q, j.EActivation_Activate)
    j.destroy(p)
    j.destroy(q)
  }

  onContact(handler: (event: ContactEvent) => void): void {
    this.contacts.onContact(handler)
  }

  get droppedContacts(): number {
    return this.contacts.droppedContacts
  }

  // -- statics --

  loadChunk(chunk: ChunkStatics): void {
    if (this.chunks.has(chunk.chunkId)) this.unloadChunk(chunk.chunkId)
    const j = this.jolt
    type Make = { id: ShapeId; layer: number; make: () => InstanceType<Jolt['Shape']>; pos: Vec3; yaw: number }
    const items: Make[] = []
    const t = chunk.terrain
    if (t) {
      items.push({
        id: t.id,
        layer: LAYERS.terrain,
        pos: [0, 0, 0],
        yaw: 0,
        make: () => {
          const grid = toPhysicsGrid(t.heights, t.samples, t.spacing ?? 1)
          const s = new j.HeightFieldShapeSettings()
          s.mOffset = new j.Vec3(t.originX, 0, t.originZ)
          s.mScale = new j.Vec3(1, 1, 1)
          s.mSampleCount = grid.samples
          s.mHeightSamples.resize(grid.samples * grid.samples)
          const ptr = j.getPointer(s.mHeightSamples.data()) >> 2
          j.HEAPF32.set(grid.heights, ptr)
          const result = s.Create()
          const shape = result.Get()
          shape.AddRef()
          j.destroy(result)
          j.destroy(s)
          return shape
        },
      })
    }
    for (const b of chunk.buildings ?? []) {
      items.push({ id: b.id, layer: LAYERS.building, pos: b.center, yaw: b.yaw ?? 0, make: () => new j.BoxShape(v3(j, b.halfExtents)) })
    }
    for (const r of chunk.roads ?? []) {
      items.push({
        id: r.id,
        layer: LAYERS.road,
        pos: [0, 0, 0],
        yaw: 0,
        make: () => {
          const s = new j.ConvexHullShapeSettings()
          for (let i = 0; i + 2 < r.points.length; i += 3) s.mPoints.push_back(new j.Vec3(r.points[i] as number, r.points[i + 1] as number, r.points[i + 2] as number))
          const result = s.Create()
          const shape = result.Get()
          shape.AddRef()
          j.destroy(result)
          j.destroy(s)
          return shape
        },
      })
    }
    for (const p of chunk.props ?? []) {
      items.push({ id: p.id, layer: LAYERS.prop, pos: p.position, yaw: 0, make: () => new j.CylinderShape(p.halfHeight, p.radius, Math.min(0.05, p.radius)) })
    }
    items.sort((a, b) => a.id - b.id)
    const ids: ShapeId[] = []
    for (const item of items) {
      this.createBody(item.id, item.make(), item.pos, [0, dsin(item.yaw / 2), 0, dcos(item.yaw / 2)], 'static', item.layer, undefined, chunk.chunkId, false)
      ids.push(item.id)
    }
    this.chunks.set(chunk.chunkId, ids)
  }

  unloadChunk(chunkId: number): void {
    const ids = this.chunks.get(chunkId)
    if (!ids) return
    for (const id of [...ids].sort((a, b) => b - a)) this.removeBody(id)
    this.chunks.delete(chunkId)
  }

  /** Create and add one body. The shape is owned by the body from here on. */
  createBody(
    id: ShapeId,
    shape: InstanceType<Jolt['Shape']>,
    position: Vec3,
    rotation: readonly [number, number, number, number],
    motion: 'dynamic' | 'kinematic' | 'static',
    layer: number,
    mass: number | undefined,
    chunkId: number | undefined,
    sensor: boolean,
    extra?: { restitution?: number; velocity?: Vec3; mask?: number },
  ): BodyRecord {
    if (this.records.has(id)) throw new PhysicsError('BAD_ARGUMENT', `duplicate body id ${id}`)
    const j = this.jolt
    const pos = new j.RVec3(position[0], position[1], position[2])
    const rot = new j.Quat(rotation[0], rotation[1], rotation[2], rotation[3])
    const mt = motion === 'dynamic' ? j.EMotionType_Dynamic : motion === 'kinematic' ? j.EMotionType_Kinematic : j.EMotionType_Static
    const bcs = new j.BodyCreationSettings(shape, pos, rot, mt, objectLayerOf(layer))
    if (mass !== undefined) {
      bcs.mOverrideMassProperties = j.EOverrideMassProperties_CalculateInertia
      bcs.mMassPropertiesOverride.mMass = mass
    }
    bcs.mRestitution = Math.min(0.9, Math.max(0, extra?.restitution ?? 0.2))
    // Drag is ours (CITY-AVATAR-R023): the engine adds no damping of its own.
    bcs.mLinearDamping = 0
    bcs.mAngularDamping = 0
    if (sensor) bcs.mIsSensor = true
    const body = this.bodies.CreateBody(bcs)
    body.SetUserData(id)
    j.destroy(bcs)
    j.destroy(pos)
    j.destroy(rot)
    this.bodies.AddBody(body.GetID(), motion === 'static' ? j.EActivation_DontActivate : j.EActivation_Activate)
    const record: BodyRecord = { id, body, layer, mask: extra?.mask ?? maskOf(layer), chunkId, sensor }
    this.registerBody(record, body.GetID().GetIndexAndSequenceNumber())
    if (extra?.velocity) {
      const v = v3(j, extra.velocity)
      this.bodies.SetLinearVelocity(body.GetID(), v)
      j.destroy(v)
    }
    return record
  }

  addBody(desc: BodyDesc): void {
    const j = this.jolt
    const shape = desc.shape.kind === 'sphere' ? new j.SphereShape(desc.shape.radius) : new j.BoxShape(v3(j, desc.shape.halfExtents))
    this.createBody(desc.id, shape, desc.pose.position, desc.pose.rotation, desc.motion, desc.layer, desc.massKg, undefined, false, {
      ...(desc.restitution !== undefined ? { restitution: desc.restitution } : {}),
      ...(desc.velocity ? { velocity: desc.velocity } : {}),
      ...(desc.mask !== undefined ? { mask: desc.mask } : {}),
    })
  }

  removeBody(id: ShapeId): void {
    const rec = this.records.get(id)
    if (!rec) return
    const bid = rec.body.GetID()
    this.unregisterBody(rec)
    this.byIndex.delete(bid.GetIndexAndSequenceNumber())
    this.records.delete(id)
    this.bodies.RemoveBody(bid)
    this.bodies.DestroyBody(bid)
  }

  bodyState(id: ShapeId): BodyState | undefined {
    const rec = this.records.get(id)
    if (!rec) return undefined
    const p = rec.body.GetPosition()
    const q = rec.body.GetRotation()
    const v = rec.body.GetLinearVelocity()
    return { position: [p.GetX(), p.GetY(), p.GetZ()], rotation: [q.GetX(), q.GetY(), q.GetZ(), q.GetW()], velocity: [v.GetX(), v.GetY(), v.GetZ()] }
  }

  ignorePair(a: ShapeId, b: ShapeId): void {
    this.ignore.add(a, b)
  }

  moveKinematic(id: ShapeId, pose: Pose, dt: number): void {
    const rec = this.records.get(id)
    if (!rec) throw new PhysicsError('BAD_ARGUMENT', `unknown body ${id}`)
    const j = this.jolt
    const p = new j.RVec3(pose.position[0], pose.position[1], pose.position[2])
    const q = new j.Quat(pose.rotation[0], pose.rotation[1], pose.rotation[2], pose.rotation[3])
    this.bodies.MoveKinematic(rec.body.GetID(), p, q, dt)
    j.destroy(p)
    j.destroy(q)
  }

  setGravity(g: Vec3): void {
    const v = v3(this.jolt, g)
    this.system.SetGravity(v)
    this.jolt.destroy(v)
  }

  applyForce(id: ShapeId, force: Vec3): void {
    const rec = this.records.get(id)
    if (!rec) throw new PhysicsError('BAD_ARGUMENT', `unknown body ${id}`)
    const f = v3(this.jolt, force)
    this.bodies.AddForce(rec.body.GetID(), f, this.jolt.EActivation_Activate)
    this.jolt.destroy(f)
  }

  applyForceAt(id: ShapeId, force: Vec3, point: Vec3): void {
    const rec = this.records.get(id)
    if (!rec) throw new PhysicsError('BAD_ARGUMENT', `unknown body ${id}`)
    const f = v3(this.jolt, force)
    const p = new this.jolt.RVec3(point[0], point[1], point[2])
    this.bodies.AddForce(rec.body.GetID(), f, p, this.jolt.EActivation_Activate)
    this.jolt.destroy(f)
    this.jolt.destroy(p)
  }

  applyTorque(id: ShapeId, torque: Vec3): void {
    const rec = this.records.get(id)
    if (!rec) throw new PhysicsError('BAD_ARGUMENT', `unknown body ${id}`)
    const t = v3(this.jolt, torque)
    this.bodies.AddTorque(rec.body.GetID(), t, this.jolt.EActivation_Activate)
    this.jolt.destroy(t)
  }

  step(dt: number): void {
    this.ji.Step(dt, this.collisionSteps)
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    worlds.delete(this.frameId)
    this.jolt.destroy(this.ji)
  }
}

const maskOf = (layer: number): number => {
  for (const [name, bit] of Object.entries(LAYERS)) if (bit === layer) return DEFAULT_MASKS[name as keyof typeof DEFAULT_MASKS]
  return 0
}

/**
 * Create the world of one frame. Refuses `FRAME_LIMIT` for a fifth world and
 * `PHYSICS_UNAVAILABLE` when the engine did not start.
 * @spec CITY-AVATAR-R009.1
 */
// spec: CITY-AVATAR-R009.1
export const createPhysicsWorld = (frameId: number, settings: PhysicsSettings): PhysicsWorld => {
  const j = joltOrRefuse()
  if (worlds.has(frameId)) throw new PhysicsError('BAD_ARGUMENT', `frame ${frameId} already has a world`)
  if (worlds.size >= MAX_FRAMES) throw new PhysicsError('FRAME_LIMIT')
  const world = new PhysicsWorldImpl(j, frameId, settings)
  worlds.set(frameId, world)
  internalsOf.set(world, world)
  return world
}

/** Step one world by `dt` seconds with one collision step, then deliver its contacts. */
// spec: CITY-AVATAR-R009.1
export const stepPhysics = (world: PhysicsWorld, dt: number): void => {
  const impl = world as PhysicsWorldImpl
  impl.step(dt)
}

/** Deliver the contacts buffered during the substeps, sorted and capped (CITY-AVATAR-R022). */
// spec: CITY-AVATAR-R022
export const deliverContacts = (world: PhysicsWorld): number => internals(world).contacts.deliver()
