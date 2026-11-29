// GAME-AUDIO-OCCLUSION/index.ts — Public API for audio occlusion

export {
  addOcclusion,
  detectOcclusion,
  clearOcclusions,
  type OcclusionHit,
} from './detect.js';

export {
  applyAttenuation,
  calculateAttenuation,
} from './attenuate.js';

export {
  applyMuffle,
  applyMuffleToGain,
} from './muffle.js';
