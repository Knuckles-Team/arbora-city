/**
 * @file spring.ts
 * @description The one spring implementation outside the physics engine
 * (CITY-AVATAR-R025): the kept modules of `src/game/physics/spring/`,
 * re-exported for the camera arms and the camera roll damping. Wheel
 * suspension and ragdoll joints run inside the engine.
 */
// spec: CITY-AVATAR-R025
export { createSpring, createSpringWithRestLength, type SpringConnection, type SpringState } from '../../game/physics/spring/create'
export { setSpringStiffness } from '../../game/physics/spring/stiffness'
export { setSpringDamping } from '../../game/physics/spring/damping'
export { calculateSpringForce as springForce, type SpringForceResult } from '../../game/physics/spring/force'
