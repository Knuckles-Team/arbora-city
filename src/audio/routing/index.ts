// GAME-AUDIO-ROUTING/index.ts — Public API for audio routing

export {
  AUDIO_GROUPS,
  initAudioGroups,
  defineAudioGroup,
  getAudioGroup,
  getAllAudioGroups,
  hasAudioGroup,
  type AudioGroup,
} from './define.js';

export {
  routeSound,
  getRoutedSource,
  removeRoutedSource,
  reRoute,
  type RoutedSource,
} from './route.js';

export {
  setGroupPriority,
  getGroupPriority,
  comparePriority,
  isHigherPriority,
  isCriticalPriority,
} from './priority.js';
