// GAME-PHYSICS-COLLISIONS-R001 — Physics collisions index module

export type {
  CollisionShape,
  SphereShapeParams,
  BoxShapeParams,
  CapsuleShapeParams,
  ShapeData,
  Vector3,
  EulerRotation,
  PhysicsBody,
  RaycastResult,
  CollisionEvent,
  CollisionIgnorePair,
  OverlapResult,
} from '../../types/physics.js';

export { CollisionShapeType } from '../../types/physics.js';

export { createSphereShape, createBoxShape, createCapsuleShape } from './shape.js';
export { detectCollision } from './detect.js';
export { resolveCollision } from './resolve.js';
export { raycast } from './raycast.js';
export { CollisionCallbackManager, type CollisionCallback } from './callback.js';
export { CollisionIgnoreManager } from './ignore.js';
export { queryOverlaps } from './overlap.js';
export { updateTransform, setEnabled } from './transform.js';
