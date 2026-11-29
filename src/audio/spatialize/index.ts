// GAME-AUDIO-SPATIALIZE/index.ts — Public API for 3D spatial audio positioning

export {
  SpatialSource,
  positionSource,
  getSource,
  removeSource,
  getAllSources,
} from './position.js';

export {
  calculateDistanceAttenuation,
  applyDistanceAttenuation,
} from './distance.js';

export {
  Velocity3D,
  calculateDopplerShift,
  applyDopplerToPanner,
} from './doppler.js';
