// GAME-PHYSICS-SPRING — Spring physics module
// spec: GAME-PHYSICS-SPRING

export {
  SpringConnection,
  SpringState,
  createSpring,
  createSpringWithRestLength,
} from './create.js';

export {
  DampingConfig,
  setSpringStiffness,
  setSpringStiffnessRange,
  getEffectiveStiffness,
  softenSpring,
} from './stiffness.js';

export {
  setSpringDamping,
  calculateDampingRatio,
  isCriticallyDamped,
  setTargetDamping,
} from './damping.js';

export {
  SpringForceResult,
  calculateSpringForce,
  updateSpringForce,
  calculateSpringEnergy,
} from './force.js';
