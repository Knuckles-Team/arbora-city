// GAME-PHYSICS-DESTRUCTION-R001 — Physics destruction index module

export type { DestructibleDefinition, DestructibleObject } from './define.js';
export { createDestructibleDefinition } from './define.js';
export { applyDamage, falloffDamage, isCritical } from './damage.js';
export { shouldBreak, breakObject } from './break.js';
export { generateDebris } from './debris.js';
export { replaceWithDebris } from './replace.js';
