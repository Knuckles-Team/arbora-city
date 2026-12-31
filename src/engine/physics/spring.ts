/**
 * @file spring.ts
 * @description The one spring implementation outside the physics engine
 * (CITY-AVATAR-R025): the spring modules of `src/engine/physics/spring/`,
 * re-exported for the camera arms and the camera roll damping. Wheel
 * suspension and ragdoll joints run inside the engine.
 */
// spec: CITY-AVATAR-R025
export { createSpring, createSpringWithRestLength, type SpringConnection, type SpringState } from './spring/create'
export { setSpringStiffness } from './spring/stiffness'
export { setSpringDamping } from './spring/damping'
export { calculateSpringForce as springForce, type SpringForceResult } from './spring/force'
