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
