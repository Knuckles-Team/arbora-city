// GAME-RENDERING-TONE — Tone mapping and HDR system
// spec: GAME-RENDERING-TONE

export {
  ToneMappingType,
  type ToneMappingConfig,
  selectToneMappingType,
  getToneMappingType,
  applyToneMapping,
  applyToneMappingToBuffer,
  getToneMappingConfig,
} from './type.js';

export {
  type ExposureConfig,
  adjustExposure,
  getExposure,
  applyExposure,
  applyExposureToBuffer,
  computeAverageLuminance,
  setTargetBrightness,
  getExposureConfig,
} from './exposure.js';

export {
  HDRFormat,
  type HDRPipelineConfig,
  processHDRBuffer,
  applyConfiguredToneMapping,
  setHDR,
  setHDRFormat,
  setAutoExposure,
  getHDRConfig,
  hdrToLDR,
  ldrToHDR,
} from './pipeline.js';
