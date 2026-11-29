// GAME-VEHICLES-BOATS — Boat system public API
// Re-exports all boat subsystems.

export { BoatDefinition, type BoatType } from './define.js';
export { BoatEnterSystem } from './enter.js';
export { BoatExitSystem } from './exit.js';
export { BoatSteerSystem } from './steer.js';
export { BoatThrottleSystem } from './throttle.js';
export { WaterResistanceSystem } from './resistance.js';
export { BoatPassengerSystem } from './passengers.js';
export { BoatCollisionSystem } from './collision.js';
