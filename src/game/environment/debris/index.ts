// GAME-ENVIRONMENT-DEBRIS — Debris subsystem public API

export {
  DebrisTypeConfig,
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
  DebrisInteractionResult,
  walkThroughDebris,
  pickUpDebris,
} from './interact';
