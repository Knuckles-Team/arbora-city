// GAME-PHYSICS-PARTICLE — Particle physics module
// spec: GAME-PHYSICS-PARTICLE

export {
  ParticlePosition,
  ParticleUpdateConfig,
  updateParticlePosition,
  clampPosition,
} from './position.js';

export {
  ParticleBounds,
  ObjectBounds,
  CollisionResult,
  detectParticleCollision,
  detectParticleObjectCollision,
  broadPhaseCollisionCheck,
} from './collision.js';

export {
  ForceVector,
  ParticleForceConfig,
  applyForce,
  applyForces,
  calculateTerminalVelocity,
  clampVelocity,
} from './forces.js';

export {
  ParticleDefinition,
  ParticlePool,
  createParticle,
  updateLifecycles,
  removeInactiveParticles,
  resetParticle,
  countActiveParticles,
  findParticle,
} from './lifecycle.js';
