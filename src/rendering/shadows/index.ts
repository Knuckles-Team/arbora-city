// GAME-RENDERING-SHADOWS — Shadow rendering module
// spec: GAME-RENDERING-SHADOWS

export {
  ShadowMapResolution,
  ShadowLightSource,
  ShadowMap,
  generateShadowMap,
  getShadowMap,
  getShadowMapsForLight,
  destroyShadowMap,
  getShadowMapCount,
} from './generate.js';

export {
  ShadowCascadeConfig,
  CascadeSplit,
  setShadowCascadeCount,
  setShadowCascadeSplits,
  calculateCascadeSplits,
  setCascadeFarPlane,
  getCascadeConfig,
} from './cascades.js';

export {
  ShadowFilterType,
  ShadowFilterConfig,
  setShadowFilterType,
  setShadowFilterRadius,
  sampleShadowPCF,
  filterShadowMap,
  getFilterConfig,
} from './filter.js';

export {
  ShadowTransform,
  ShadowUpdateResult,
  updateShadowPosition,
  updateAllShadows,
  setShadowDirection,
  setShadowScale,
  getShadowTransform,
} from './update.js';

export {
  ShadowCaster,
  ShadowCastConfig,
  castShadow,
  getShadowCasters,
  isShadowCaster,
  disableShadowCast,
  removeShadowCaster,
  getShadowCastConfig,
  setShadowCastConfig,
  countShadowCasters,
} from './cast.js';

export {
  ShadowReceiver,
  ShadowSampleResult,
  receiveShadow,
  sampleShadowOnSurface,
  getShadowReceivers,
  disableShadowReceive,
  removeShadowReceiver,
  countShadowReceivers,
} from './receive.js';

export {
  FrustumPlane,
  Frustum,
  AABB,
  CullResult,
  ShadowCullConfig,
  isAABBInViewFrustum,
  isWithinCullDistance,
  cullShadow,
  cullAllShadows,
  setCullMaxDistance,
  getCullConfig,
} from './cull.js';

export {
  ShadowToggleState,
  toggleAllShadows,
  toggleShadowCasting,
  toggleShadowReceiving,
  toggleShadowCascades,
  toggleShadowFiltering,
  areShadowsEnabled,
  isCastingEnabled,
  isReceivingEnabled,
  getShadowToggleState,
  resetShadowToggles,
} from './toggle.js';
