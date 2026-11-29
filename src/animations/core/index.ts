// GAME-ANIMATIONS-CORE/index.ts — Public API for the animation core system

export {
  playAnimation,
  playAnimationAt,
} from './play.js';

export {
  stopAnimation,
  stopAnimationAtEnd,
} from './stop.js';

export {
  startBlend,
  tickBlend,
  getBlendWeight,
  type BlendConfig,
} from './blend.js';

export {
  registerEvent,
  onEvent,
  offEvent,
  fireEvents,
  type AnimationEventListener,
} from './event.js';

export {
  addLayer,
  setLayerWeight,
  removeLayer,
  getLayers,
  clearLayers,
  tickLayers,
  setLayerActive,
  getLayer,
  type AnimLayer,
} from './layer.js';

export {
  AnimationState,
  setAnimationState,
  getAnimationState,
  getAllStates,
  isPlaying,
  clearState,
  clearAllStates,
  type CharacterAnimState,
} from './state.js';

export {
  setLoopConfig,
  getLoopConfig,
  tickLoop,
  type LoopConfig,
} from './loop.js';

export {
  startFade,
  tickFade,
  cancelFade,
  isFading,
  type FadeConfig,
  type FadeDirection,
} from './fade.js';
