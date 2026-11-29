// GAME-RENDERING-POSTPIPELINE — Post-processing pipeline system
// spec: GAME-RENDERING-POSTPIPELINE

export {
  PostEffect,
  OrderedEffect,
  PipelineOrderConfig,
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
  EffectConfig,
  PipelineConfig,
  configureEffect,
  getEffectConfig,
  getAllEffectConfigs,
  setPipelineResolution,
  getPipelineResolution,
  setMaxPasses,
  getPipelineConfig,
} from './configure.js';

export {
  PipelineToggleState,
  togglePipeline,
  toggleIndividualToggles,
  isPipelineEnabled,
  areIndividualTogglesEnabled,
  getPipelineToggleState,
  resetPipelineToggles,
} from './toggle.js';

export {
  PipelineRenderResult,
  EffectRenderer,
  RegisteredEffect,
  registerEffectRenderer,
  renderPipeline,
  getRegisteredEffectCount,
  getRegisteredEffectNames,
  unregisterEffect,
} from './render.js';
