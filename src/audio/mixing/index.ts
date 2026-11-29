// GAME-AUDIO-MIXING/index.ts — Public API for audio mixing

export {
  MixChannel,
  createChannel,
  getChannel,
  mixChannels,
  setChannelVolume,
  getChannels,
  removeChannel,
} from './mix.js';

export {
  EnvelopePoint,
  VolumeEnvelope,
  createLinearEnvelope,
  createFadeIn,
  createFadeOut,
  evaluateEnvelope,
  applyEnvelopeToGain,
} from './envelope.js';

export {
  DuckConfig,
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
