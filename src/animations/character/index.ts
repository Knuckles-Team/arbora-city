// GAME-ANIMATIONS-CHARACTER/index.ts — Public API for character animations

export { playWalk, stopWalk, isWalking } from './walk.js';
export { playRun, stopRun, isRunning } from './run.js';
export { playJump, isJumping, cancelJump } from './jump.js';
export { playCrouch, playStand, isCrouching } from './crouch.js';
export { playSwim, playTreading, isSwimming } from './swim.js';
export { playProne, playStandProne, isProne } from './prone.js';
export { playAim, playHipFire, isAiming } from './aim.js';
export { playInteract, isInteracting } from './interact.js';
