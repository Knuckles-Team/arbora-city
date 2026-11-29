// GAME-PHYSICS-EXPLOSION-R001 — Physics explosion index module

export type { PhysicsBody, Vector3 } from '../../types/physics.js';
export type { DestructibleObject } from '../destruction/define.js';
export type { BlastParams } from './blast.js';

export { calculateBlastForce, isInBlastRadius, DEFAULT_BLAST } from './blast.js';
export { applyExplosionForce } from './force.js';
export { calculateDamage } from './damage.js';
export { propagateShockwave } from './shockwave.js';
export { destroyInBlast } from './destroy.js';
