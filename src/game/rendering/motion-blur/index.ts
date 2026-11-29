// GAME-RENDERING-MOTIONBLUR — Motion blur rendering module
// spec: GAME-RENDERING-MOTIONBLUR

export {
  MotionBlurIntensityConfig,
  setMotionBlurIntensity,
  getMotionBlurIntensity,
  setMotionBlurIntensityRange,
  getMotionBlurIntensityConfig,
} from './intensity.js';

export {
  MotionVector,
  CameraMotion,
  calculateMotionVectors,
  calculateMotionMagnitude,
  getMotionVectorAt,
} from './vector.js';

export {
  MotionBlurQuality,
  MotionBlurResult,
  renderMotionBlur,
  setMotionBlurQuality,
  getMotionBlurQuality,
} from './render.js';
