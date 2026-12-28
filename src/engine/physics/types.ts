/**
 * @file types.ts
 * @description The physics seam (CITY-ARCH-R020.3, CITY-AVATAR-R009.1). Every
 * exported function of `src/engine/physics/jolt/` takes and returns only these
 * types: plain numbers, typed arrays and our own ids. No upstream type or handle
 * appears here, in `src/game/`, in `SimState` or in a save.
 */

/** Our id of one body or static shape. Never an upstream handle. */
export type ShapeId = number

/** A position in metres in a frame's local tangent frame: x, y, z. */
export type Vec3 = readonly [number, number, number]

/** An orientation as a unit quaternion: x, y, z, w. */
export type Quat = readonly [number, number, number, number]

/** A pose of one body. */
export interface Pose {
  readonly position: Vec3
  readonly rotation: Quat
}

/** An axis-aligned box: minimum and maximum corners. */
export interface Aabb {
  readonly min: Vec3
  readonly max: Vec3
}

/** One result of a ray, an overlap or a box query, in our own terms. */
export interface Hit {
  readonly id: ShapeId
  readonly point: Vec3
  readonly normal: Vec3
  readonly distance: number
}

/** One delivered contact between two bodies, identified by our ids (CITY-AVATAR-R022). */
export interface ContactEvent {
  readonly a: ShapeId
  readonly b: ShapeId
  readonly point: Vec3
  readonly normal: Vec3
  readonly impulse: number
}

/** A shape to test against the world: a sphere or a box. */
export type OverlapShape =
  | { readonly kind: 'sphere'; readonly center: Vec3; readonly radius: number }
  | { readonly kind: 'box'; readonly center: Vec3; readonly halfExtents: Vec3 }

/** One collision world per active frame. The method names are the ones of the former design. */
export interface CollisionWorld {
  readonly frameId: number
  /** Shapes of loaded chunks whose bounds meet the box, in ascending id order. */
  query(aabb: Aabb): ShapeId[]
  /** The nearest hit along the ray, or `undefined`. `dir` is a unit vector. */
  raycast(origin: Vec3, dir: Vec3, maxDist: number): Hit | undefined
  /** Every shape the given shape overlaps, in ascending id order. */
  overlap(shape: OverlapShape): Hit[]
  /** Move a kinematic body. */
  setTransform(id: ShapeId, pose: Pose): void
  /** Register a handler for the contacts delivered after each step. */
  onContact(handler: (event: ContactEvent) => void): void
}

/** Settings of one physics world (CITY-AVATAR-R009.1). */
export interface PhysicsSettings {
  readonly maxBodies: number
  readonly maxBodyPairs: number
  readonly maxContactConstraints: number
  /** Job threads besides the calling one; 0 steps on the calling thread. Only the multithreaded module uses more than 0. */
  readonly workerThreads?: number
}

/**
 * `maxBodies` is 4096 on `phone` and 16384 otherwise. `workerThreads` is what the profile asks of the threaded module
 * (CITY-ARCH-R020.9): 2 on `laptop`, `desktop` and `phone-native`, none on `phone`. 2 is the count that meets the
 * `city` scene budget: the bench measures 1.5 to 1.8 ms at 2 job threads and 2.0 to 3.0 ms at 4, where the
 * hand-off between threads costs more than a 75-body scene gains. The loader honours it only in an isolated page.
 */
export const PHYSICS_SETTINGS = {
  phone: { maxBodies: 4096, maxBodyPairs: 16384, maxContactConstraints: 8192, workerThreads: 0 },
  default: { maxBodies: 16384, maxBodyPairs: 16384, maxContactConstraints: 8192, workerThreads: 2 },
} as const satisfies Record<string, PhysicsSettings>

/** One axis-aligned-in-yaw box of a building footprint. */
export interface BoxStatic {
  readonly id: ShapeId
  readonly center: Vec3
  readonly halfExtents: Vec3
  readonly yaw?: number
}

/** One road ribbon segment as the points of its convex hull, x y z triples. */
export interface RoadStatic {
  readonly id: ShapeId
  readonly points: Float32Array
}

/** One prop as a vertical cylinder. */
export interface PropStatic {
  readonly id: ShapeId
  readonly position: Vec3
  readonly radius: number
  readonly halfHeight: number
}

/** The terrain of one chunk: a square grid of heights at 1 m spacing. */
export interface TerrainStatic {
  readonly id: ShapeId
  /** World position of sample (0, 0) in x and z. */
  readonly originX: number
  readonly originZ: number
  /** Samples per side. */
  readonly samples: number
  /** Metres between samples; 1 when absent. The adapter resamples to 1 m. */
  readonly spacing?: number
  /** `samples * samples` heights, row-major by z then x. */
  readonly heights: Float32Array
}

/** The static shapes of one loaded chunk. */
export interface ChunkStatics {
  readonly chunkId: number
  readonly terrain?: TerrainStatic
  readonly buildings?: readonly BoxStatic[]
  readonly roads?: readonly RoadStatic[]
  readonly props?: readonly PropStatic[]
}

/** A dynamic or kinematic body that game code adds to a world. */
export interface BodyDesc {
  readonly id: ShapeId
  readonly shape: { readonly kind: 'sphere'; readonly radius: number } | { readonly kind: 'box'; readonly halfExtents: Vec3 }
  readonly pose: Pose
  readonly motion: 'dynamic' | 'kinematic' | 'static'
  readonly layer: number
  /** Layers this body collides with; the layer default when absent. */
  readonly mask?: number
  readonly massKg?: number
  readonly restitution?: number
  readonly velocity?: Vec3
}

/** The state of one body after a step, in our terms. */
export interface BodyState {
  readonly position: Vec3
  readonly rotation: Quat
  readonly velocity: Vec3
}

/** One physics world: the queries of `CollisionWorld` plus chunk loading and body control. */
export interface PhysicsWorld extends CollisionWorld {
  /** Add the static shapes of a chunk in ascending id order. */
  loadChunk(chunk: ChunkStatics): void
  /** Remove every shape of a chunk. */
  unloadChunk(chunkId: number): void
  addBody(desc: BodyDesc): void
  removeBody(id: ShapeId): void
  bodyState(id: ShapeId): BodyState | undefined
  /** Never collide the two bodies. */
  ignorePair(a: ShapeId, b: ShapeId): void
  /** Move a kinematic body to `pose` over `dt` seconds so bodies standing on it inherit its velocity. */
  moveKinematic(id: ShapeId, pose: Pose, dt: number): void
  /** Set the world gravity vector in m/s squared. */
  setGravity(g: Vec3): void
  /** Add a force through the centre of mass for the next step; the engine clears it after the step. */
  applyForce(id: ShapeId, force: Vec3): void
  /** Add a force at a world point for the next step. */
  applyForceAt(id: ShapeId, force: Vec3, point: Vec3): void
  /** Add a torque for the next step. */
  applyTorque(id: ShapeId, torque: Vec3): void
  /** Contacts dropped over the per-step cap since creation. */
  readonly droppedContacts: number
  dispose(): void
}

/** One walker's controller in a world, by our id. */
export interface CharacterHandle {
  readonly id: ShapeId
}

/** What `moveCharacter` returns after one substep. */
export interface CharacterState {
  /** Position of the feet in metres. */
  readonly position: Vec3
  readonly grounded: boolean
  /** The ground normal, or straight up when not grounded. */
  readonly groundNormal: Vec3
  readonly velocity: Vec3
}

/** The plain drivetrain and tyre record of one wheeled vehicle (CITY-DRIVING-R009.7). */
export interface VehicleTuning {
  readonly massKg: number
  readonly wheels: number
  /** `[rpm, normalised torque]` pairs sorted by rpm. */
  readonly torqueCurve: ReadonlyArray<readonly [number, number]>
  readonly maxTorqueNm: number
  readonly minRpm: number
  readonly maxRpm: number
  readonly gearRatios: readonly number[]
  readonly reverseRatio: number
  readonly shiftUpRpm: number
  readonly shiftDownRpm: number
  readonly clutchS: number
  /** `[slip ratio, factor]` pairs sorted by slip ratio. */
  readonly longitudinalFriction: ReadonlyArray<readonly [number, number]>
  /** `[slip angle in degrees, factor]` pairs sorted by angle. */
  readonly lateralFriction: ReadonlyArray<readonly [number, number]>
  readonly suspension: { readonly restLengthM: number; readonly travelM: number }
}

/** Body and wheel geometry of one wheeled vehicle. */
export interface WheeledProfile {
  readonly id: ShapeId
  readonly tuning: VehicleTuning
  readonly position: Vec3
  readonly rotation: Quat
  /** Half sizes of the body box: x across, y up, z along the length. */
  readonly halfExtents: Vec3
  readonly wheelRadiusM: number
  readonly wheelWidthM: number
  readonly wheelbaseM: number
  readonly trackM: number
  readonly topSpeedMps: number
  readonly velocity?: Vec3
}

/** One substep of driver input. */
export interface VehicleInput {
  /** -1 reverse to 1 forward. */
  readonly throttle: number
  /** -1 left to 1 right. */
  readonly steer: number
  readonly brake: number
  readonly handbrake: boolean
}

/** What `stepWheeled` reads back. */
export interface VehicleState {
  readonly position: Vec3
  readonly rotation: Quat
  readonly velocity: Vec3
  /** Forward speed along the body's heading, m/s. */
  readonly speedMps: number
  /** The front wheels' steering angle in degrees. */
  readonly steerAngleDeg: number
  /** Compression of each wheel's suspension in metres below its rest length. */
  readonly suspensionCompressionM: readonly number[]
  readonly rpm: number
  readonly gear: number
}

/** A wheeled vehicle in a world, by our id. */
export interface WheeledHandle {
  readonly id: ShapeId
  readonly topSpeedMps: number
}

/** Our id of one boat, plane or helicopter body. */
export interface HullHandle {
  readonly id: ShapeId
}

/** A boat's shape and engine. */
export interface BoatProfile {
  readonly id: ShapeId
  readonly position: Vec3
  readonly halfExtents: Vec3
  readonly massKg: number
  /** Thrust at full throttle in newtons. */
  readonly thrustN: number
  /** Linear drag coefficient in N s/m. */
  readonly dragNsPerM: number
  /** The water surface height at a point and time (CITY-RENDER-R002.4). */
  readonly waveHeight: (x: number, z: number, tSec: number) => number
}

/** Boat input for one substep. */
export interface BoatInput {
  readonly throttle: number
  readonly steer: number
}

/** What `stepHull` reads back. */
export interface BoatState {
  readonly position: Vec3
  readonly rotation: Quat
  readonly velocity: Vec3
  /** Metres of hull below the water surface at the keel centre. */
  readonly draftM: number
  /** True when the water is under 0.8 m deep and the boat will not move. */
  readonly grounded: boolean
}

/** An aircraft's shape and limits. */
export interface AircraftProfile {
  readonly id: ShapeId
  readonly position: Vec3
  readonly rotation: Quat
  readonly velocity?: Vec3
  readonly halfExtents: Vec3
  readonly massKg: number
  readonly wingAreaM2: number
  readonly thrustN: number
  /** Zero-lift drag coefficient. */
  readonly cd0: number
  readonly aspectRatio: number
  /** Pitch, roll and yaw rate limits in rad/s. */
  readonly maxRates: Vec3
}

/** Plane input: each of elevator, aileron, rudder and throttle. */
export interface PlaneInput {
  readonly elevator: number
  readonly aileron: number
  readonly rudder: number
  readonly throttle: number
}

/** Helicopter input. */
export interface HeliInput {
  /** -1 to 1 around the hover thrust. */
  readonly collective: number
  /** Cyclic pitch and roll, -1 to 1, up to 20 degrees of rotor tilt. */
  readonly cyclicPitch: number
  readonly cyclicRoll: number
  readonly pedal: number
}

/** What the flight steps read back. */
export interface AircraftState {
  readonly position: Vec3
  readonly rotation: Quat
  readonly velocity: Vec3
  /** Angle of attack in degrees (planes). */
  readonly alphaDeg: number
  /** Lift in newtons (planes). */
  readonly liftN: number
}
