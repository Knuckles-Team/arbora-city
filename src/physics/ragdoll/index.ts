// GAME-PHYSICS-RAGDOLL-R001 — Physics ragdoll index module

export type { PhysicsBody, Vector3 } from '../../types/physics.js';

export { RagdollState } from '../../types/physics.js';
export { RagdollState as RagdollStateEnum, type RagdollContext } from './activate.js';
export { activateRagdoll } from './activate.js';
export { createJointLimit, clampJointAngle, type JointLimit } from './joint.js';
export { applyRagdollForce } from './force.js';
export { isStabilized, stabilize } from './stabilize.js';
export { deactivateRagdoll } from './deactivate.js';
