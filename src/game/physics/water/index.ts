// GAME-PHYSICS-WATER-R001 — Physics water index module

export type { PhysicsBody, Vector3 } from '../../types/physics.js';

export { applyBuoyancy, calculateSubmergedFraction } from './buoyancy.js';
export { applyWaterDrag } from './drag.js';
export { simulateWave } from './waves.js';
export { detectWaterSurface } from './surface.js';
export { floatObject } from './float.js';
