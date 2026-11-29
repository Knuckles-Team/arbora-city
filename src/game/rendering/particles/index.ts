// GAME-RENDERING-PARTICLES — Particle rendering system
// spec: GAME-RENDERING-PARTICLES

export {
  ParticleBehavior,
  ParticleTextureMode,
  type ParticleTypeDef,
  defineParticleType,
  getParticleTypeDef,
  getAllParticleTypeDefs,
  removeParticleTypeDef,
  countParticleTypeDefs,
} from './define.js';

export {
  type Particle,
  type SpawnConfig,
  ParticlePool,
} from './spawn.js';

export {
  type ParticleUpdateConfig,
  updateParticles,
  updateSingleParticle,
  clampParticlePositions,
} from './update.js';

export {
  type ParticleVertex,
  type ParticleRenderBatch,
  sortParticlesBackToFront,
  generateParticleVertices,
  batchRenderParticles,
  getRenderVertexCount,
} from './render.js';

export {
  DestructionStrategy,
  type DestructionStats,
  destroyDeadParticles,
  destroyParticle,
  destroyAllParticles,
  setDestructionStrategy,
  getDestructionStrategy,
} from './destroy.js';

export {
  type CollisionObject,
  type CollisionResult,
  detectParticleCollision,
  detectAllCollisions,
  broadPhaseCollisionCheck,
  resolveCollision,
} from './collision.js';

export {
  FadeCurve,
  type FadeConfig,
  calculateParticleAlpha,
  updateParticleFade,
  fadeParticle,
  setFadeConfig,
  getFadeConfig,
} from './fade.js';

export {
  SizeMode,
  type SizeConfig,
  calculateParticleSize,
  updateParticleSizes,
  setParticleSizeConfig,
  getParticleSizeConfig,
} from './size.js';
