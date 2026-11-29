// GAME-AUDIO-MIXING/index.ts — Public API for audio mixing

export {
  type MixChannel,
  createChannel,
  getChannel,
  mixChannels,
  setChannelVolume,
  getChannels,
  removeChannel,
} from './mix.js';

export {
  type EnvelopePoint,
  type VolumeEnvelope,
  createLinearEnvelope,
  createFadeIn,
  createFadeOut,
  evaluateEnvelope,
  applyEnvelopeToGain,
} from './envelope.js';

export {
  type DuckConfig,
  duckAudio,
  startDuck,
  releaseDuck,
  getDuckConfigs,
} from './duck.js';

export {
  ChannelPriority,
  comparePriority,
  isHigherPriority,
  highestPriority,
  isCritical,
  shouldDuck,
  getChannelPriority,
} from './priority.js';

export {
  crossfade,
  equalPowerCrossfade,
} from './crossfade.js';
