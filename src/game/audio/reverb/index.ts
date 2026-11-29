// GAME-AUDIO-REVERB/index.ts — Public API for audio reverb

export {
  REVERB_TYPES,
  initReverbTypes,
  defineReverbType,
  getReverbType,
  getAllReverbTypes,
  hasReverbType,
  type ReverbType,
} from './define.js';

export {
  applyReverb,
  removeReverb,
  type ReverbEffect,
} from './apply.js';

export { adjustDecay } from './decay.js';
export { adjustPreDelay } from './predelay.js';

export {
  createZone,
  getZoneAtPosition,
  removeZone,
  getAllZones,
  clearZones,
  type ReverbZone,
} from './zone.js';

export { transitionReverb, tickTransition } from './transition.js';
