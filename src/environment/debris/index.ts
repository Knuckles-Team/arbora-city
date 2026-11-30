// GAME-ENVIRONMENT-DEBRIS — Debris subsystem public API

export {
  DebrisTypeConfig,
  DebrisTypeRegistry,
  getDebrisTypeRegistry,
} from './define.ts';
export { DebrisPlacer, getDebrisPlacer } from './place.ts';
export {
  updateDebrisAnimation,
  animateAllDebris,
  getDebrisVisualOffset,
} from './anim.ts';
export {
  DebrisInteractionResult,
  walkThroughDebris,
  pickUpDebris,
} from './interact.ts';
