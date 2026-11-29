// GAME-RENDERING-POSTPIPELINE — Post-processing pipeline system
// spec: GAME-RENDERING-POSTPIPELINE

export {
  type PostEffect,
  type OrderedEffect,
  type PipelineOrderConfig,
  definePipelineOrder,
  getDefaultOrder,
  getSortedEffects,
  insertEffect,
  removeEffect,
  getAvailableEffects,
  getEffectAt,
  getEffectCount,
} from './order.js';

export {
  type EffectConfig,
  type PipelineConfig,
  configureEffect,
  getEffectConfig,
  getAllEffectConfigs,
  setPipelineResolution,
  getPipelineResolution,
  setMaxPasses,
  getPipelineConfig,
} from './configure.js';

export {
  type PipelineToggleState,
  togglePipeline,
  toggleIndividualToggles,
  isPipelineEnabled,
  areIndividualTogglesEnabled,
  getPipelineToggleState,
  resetPipelineToggles,
} from './toggle.js';

export {
  type PipelineRenderResult,
  type EffectRenderer,
  type RegisteredEffect,
  registerEffectRenderer,
  renderPipeline,
  getRegisteredEffectCount,
  getRegisteredEffectNames,
  unregisterEffect,
} from './render.js';
