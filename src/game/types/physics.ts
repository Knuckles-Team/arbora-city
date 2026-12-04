// CITY-AVATAR-R009.1 — Shared physics types for gravity and dynamics. Collision shapes, rays and overlaps live in
// src/engine/physics/types.ts (CollisionWorld); no second collision type remains here (CITY-AVATAR-R009.9).

/** A 3D vector. */
export interface Vector3 {
  x: number;
  y: number;
  z: number;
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
