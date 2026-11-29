// GAME-PHYSICS-GRAVITY-R001 — Physics gravity index module

export type { PhysicsBody, Vector3 } from '../../types/physics.js';

export { DEFAULT_GRAVITY, applyGravity } from './apply.js';
export { integrateVelocity } from './integrate.js';
export { applyDrag } from './drag.js';
export { moveKinematic } from './kinematic.js';
export { bounce } from './bounce.js';
export { zeroGravity, ZERO_GRAVITY } from './zero.js';
export { simulateWeight } from './weight.js';
export { applyForce } from './force.js';
