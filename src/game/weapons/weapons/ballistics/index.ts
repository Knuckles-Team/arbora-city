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
} from './trajectory.js';

export { calculateWindDrift } from './wind.js';

export { getTimeOfFlight, calculateDropCurve } from './drop.js';
export { getDamageAtDistance } from './falloff.js';
export { calculateArmorDamage } from './penetrate.js';
export { setWind, getWind } from './wind.js';
