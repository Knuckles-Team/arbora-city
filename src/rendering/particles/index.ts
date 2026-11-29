// GAME-RENDERING-PARTICLES — Particle rendering system
// spec: GAME-RENDERING-PARTICLES

export {
  ParticleBehavior,
  ParticleTextureMode,
  ParticleTypeDef,
  defineParticleType,
  getParticleTypeDef,
  getAllParticleTypeDefs,
  removeParticleTypeDef,
  countParticleTypeDefs,
} from './define.js';

export {
  Particle,
  SpawnConfig,
  ParticlePool,
} from './spawn.js';

export {
  ParticleUpdateConfig,
  updateParticles,
  updateSingleParticle,
  clampParticlePositions,
} from './update.js';

export {
  ParticleVertex,
  ParticleRenderBatch,
  sortParticlesBackToFront,
  generateParticleVertices,
  batchRenderParticles,
  getRenderVertexCount,
} from './render.js';

export {
  DestructionStrategy,
  DestructionStats,
  destroyDeadParticles,
  destroyParticle,
  destroyAllParticles,
  setDestructionStrategy,
  getDestructionStrategy,
} from './destroy.js';

export {
  CollisionObject,
  CollisionResult,
  detectParticleCollision,
  detectAllCollisions,
  broadPhaseCollisionCheck,
  resolveCollision,
} from './collision.js';

export {
  FadeCurve,
  FadeConfig,
  calculateParticleAlpha,
  updateParticleFade,
  fadeParticle,
  setFadeConfig,
  getFadeConfig,
} from './fade.js';

export {
  SizeMode,
  SizeConfig,
  calculateParticleSize,
  updateParticleSizes,
  setParticleSizeConfig,
  getParticleSizeConfig,
} from './size.js';
