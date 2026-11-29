// GAME-RENDERING-SHADOWS — Shadow rendering module
// spec: GAME-RENDERING-SHADOWS

export {
  ShadowMapResolution,
  type ShadowLightSource,
  type ShadowMap,
  generateShadowMap,
  getShadowMap,
  getShadowMapsForLight,
  destroyShadowMap,
  getShadowMapCount,
} from './generate.js';

export {
  type ShadowCascadeConfig,
  type CascadeSplit,
  setShadowCascadeCount,
  setShadowCascadeSplits,
  calculateCascadeSplits,
  setCascadeFarPlane,
  getCascadeConfig,
} from './cascades.js';

export {
  ShadowFilterType,
  type ShadowFilterConfig,
  setShadowFilterType,
  setShadowFilterRadius,
  sampleShadowPCF,
  filterShadowMap,
  getFilterConfig,
} from './filter.js';

export {
  type ShadowTransform,
  type ShadowUpdateResult,
  updateShadowPosition,
  updateAllShadows,
  setShadowDirection,
  setShadowScale,
  getShadowTransform,
} from './update.js';

export {
  type ShadowCaster,
  type ShadowCastConfig,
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
  type ShadowReceiver,
  type ShadowSampleResult,
  receiveShadow,
  sampleShadowOnSurface,
  getShadowReceivers,
  disableShadowReceive,
  removeShadowReceiver,
  countShadowReceivers,
} from './receive.js';

export {
  type FrustumPlane,
  type Frustum,
  type AABB,
  type CullResult,
  type ShadowCullConfig,
  isAABBInViewFrustum,
  isWithinCullDistance,
  cullShadow,
  cullAllShadows,
  setCullMaxDistance,
  getCullConfig,
} from './cull.js';

export {
  type ShadowToggleState,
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
