// GAME-RENDERING-VIGNETTE — Vignette post-processing effect
// spec: GAME-RENDERING-VIGNETTE

export {
  type VignetteIntensityConfig,
  setVignetteIntensity,
  getVignetteIntensity,
  setVignetteIntensityRange,
  getVignetteIntensityConfig,
  applyVignetteToPixel,
  applyVignetteToBuffer,
} from './intensity.js';

export {
  type VignetteColorConfig,
  setVignetteColor,
  getVignetteColor,
  applyVignetteColor,
  applyVignetteColorToBuffer,
  setVignetteColorPreset,
} from './color.js';

export {
  VignetteStyle,
  type VignetteStyleConfig,
  setVignetteStyle,
  getVignetteStyle,
  setVignetteSharpness,
  setVignetteAspectRatio,
  calculateVignetteFactor,
  getVignetteStyleConfig,
} from './style.js';
