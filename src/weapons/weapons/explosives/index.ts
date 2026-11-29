// GAME-WEAPONS-EXPLOSIVES — Public API

export {
  EXPLOSIVE_DEFINITIONS,
  createExplosiveInstance,
  getExplosiveDefinitions,
  getExplosiveDefinition,
  getExplosionProps,
  type ExplosionProps,
} from './define.js';
export { throwHandGrenade, throwFragGrenade, detonateExplosion, calculateBlastDamage, getActiveExplosions } from './hand.js';
export { fireRocket, detonateExplosion as detonateOnImpact } from './rocket.js';
export { explode, calculateDamage, isActive } from './explode.js';
export { calculateDamage as calcBlastDamage, getDamageForEntities } from './damage.js';
export { destroyDestructibles, isInBlastRadius, type DestructibleObject } from './destroy.js';
export { createSmokeEffect, getSmokeVisibility } from './smoke.js';
export { createMolotovEffect, getFireDamageAt, isFireActive } from './molotov.js';
