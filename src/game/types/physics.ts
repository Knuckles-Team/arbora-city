// GAME-PHYSICS-COLLISIONS-R001 — Shared physics types for collision, gravity, and dynamics

/** Collision shape types supported by the physics engine. */
export const CollisionShapeType = {
  Sphere: 'sphere',
  Box: 'box',
  Capsule: 'capsule',
} as const;
export type CollisionShapeType = (typeof CollisionShapeType)[keyof typeof CollisionShapeType];

/** A collision shape with its position and orientation. */
export interface CollisionShape {
  id: string;
  type: CollisionShapeType;
  position: Vector3;
  rotation: EulerRotation;
  enabled: boolean;
}

/** Sphere collision shape parameters. */
export interface SphereShapeParams {
  radius: number;
}

/** Box collision shape parameters. */
export interface BoxShapeParams {
  halfExtentX: number;
  halfExtentY: number;
  halfExtentZ: number;
}

/** Capsule collision shape parameters. */
export interface CapsuleShapeParams {
  radius: number;
  halfHeight: number;
}

/** Combined shape data for a CollisionShape. */
export interface ShapeData {
  params: SphereShapeParams | BoxShapeParams | CapsuleShapeParams;
}

/** A 3D vector. */
export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

/** Rotation in Euler angles (radians). */
export interface EulerRotation {
  yaw: number;
  pitch: number;
}

/** A physics body with position, velocity, and mass. */
export interface PhysicsBody {
  id: string;
  position: Vector3;
  velocity: Vector3;
  acceleration: Vector3;
  mass: number;
  linearDamping: number;
  angularDamping: number;
  isKinematic: boolean;
  isStatic: boolean;
}

/** Raycast hit result. */
export interface RaycastResult {
  hit: boolean;
  position: Vector3;
  normal: Vector3;
  distance: number;
  shapeId: string;
}

/** Collision event callback data. */
export interface CollisionEvent {
  shapeA: string;
  shapeB: string;
  contactPoint: Vector3;
  contactNormal: Vector3;
  penetrationDepth: number;
}

/** Collision ignore pair. */
export interface CollisionIgnorePair {
  shapeA: string;
  shapeB: string;
}

/** Overlap query result. */
export interface OverlapResult {
  shapeId: string;
  overlap: number;
  center: Vector3;
}
