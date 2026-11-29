// GAME-AUDIO-SPATIALIZE/index.ts — Public API for 3D spatial audio positioning

export {
  type SpatialSource,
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
  type Velocity3D,
  calculateDopplerShift,
  applyDopplerToPanner,
  applyDopplerToSource,
} from './doppler.js';
