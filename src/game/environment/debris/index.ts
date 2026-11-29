// GAME-ENVIRONMENT-DEBRIS — Debris subsystem public API

export {
  type DebrisTypeConfig,
  DebrisTypeRegistry,
  getDebrisTypeRegistry,
} from './define';
export { DebrisPlacer, getDebrisPlacer } from './place';
export {
  updateDebrisAnimation,
  animateAllDebris,
  getDebrisVisualOffset,
} from './anim';
export {
  type DebrisInteractionResult,
  walkThroughDebris,
  pickUpDebris,
} from './interact';
