// GAME-PHYSICS-SPRING — Spring physics module
// spec: GAME-PHYSICS-SPRING

export {
  type SpringConnection,
  type SpringState,
  createSpring,
  createSpringWithRestLength,
} from './create.js';

export {
  setSpringStiffness,
  setSpringStiffnessRange,
  getEffectiveStiffness,
  softenSpring,
} from './stiffness.js';

export {
  type DampingConfig,
  setSpringDamping,
  calculateDampingRatio,
  isCriticallyDamped,
  setTargetDamping,
} from './damping.js';

export {
  type SpringForceResult,
  calculateSpringForce,
  updateSpringForce,
  calculateSpringEnergy,
} from './force.js';
