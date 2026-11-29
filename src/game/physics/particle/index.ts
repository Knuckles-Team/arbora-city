// GAME-PHYSICS-PARTICLE — Particle physics module
// spec: GAME-PHYSICS-PARTICLE

export {
  type ParticlePosition,
  type ParticleUpdateConfig,
  updateParticlePosition,
  clampPosition,
} from './position.js';

export {
  type ParticleBounds,
  type ObjectBounds,
  type CollisionResult,
  detectParticleCollision,
  detectParticleObjectCollision,
  broadPhaseCollisionCheck,
} from './collision.js';

export {
  type ForceVector,
  type ParticleForceConfig,
  applyForce,
  applyForces,
  calculateTerminalVelocity,
  clampVelocity,
} from './forces.js';

export {
  type ParticleDefinition,
  type ParticlePool,
  createParticle,
  updateLifecycles,
  removeInactiveParticles,
  resetParticle,
  countActiveParticles,
  findParticle,
} from './lifecycle.js';
