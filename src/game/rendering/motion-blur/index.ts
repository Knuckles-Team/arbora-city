// GAME-RENDERING-MOTIONBLUR — Motion blur rendering module
// spec: GAME-RENDERING-MOTIONBLUR

export {
  type MotionBlurIntensityConfig,
  setMotionBlurIntensity,
  getMotionBlurIntensity,
  setMotionBlurIntensityRange,
  getMotionBlurIntensityConfig,
} from './intensity.js';

export {
  type MotionVector,
  type CameraMotion,
  calculateMotionVectors,
  calculateMotionMagnitude,
  getMotionVectorAt,
} from './vector.js';

export {
  MotionBlurQuality,
  type MotionBlurResult,
  renderMotionBlur,
  setMotionBlurQuality,
  getMotionBlurQuality,
} from './render.js';
