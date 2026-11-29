// GAME-WEAPONS-BALLISTICS — Public API

export {
  BallisticsEngine,
  calculateTrajectory,
  applyBulletDrop,
  calculateDamageFalloff,
  applyArmorPenetration,
  handleRicochet,
  calculateMuzzleVelocity,
  calculateBulletSpread,
  calculateWindDrift,
} from './trajectory.js';

export { getTimeOfFlight, calculateDropCurve } from './drop.js';
export { getDamageAtDistance } from './falloff.js';
export { calculateArmorDamage } from './penetrate.js';
export { setWind, getWind } from './wind.js';
