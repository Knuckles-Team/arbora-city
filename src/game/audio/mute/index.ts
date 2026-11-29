// GAME-AUDIO-MUTE/index.ts — Public API for audio mute management

export { toggle, set, get } from './toggle.js';
export { persistMute, loadPersistedMute, clearPersistedMute } from './persist.js';
export {
  type MuteIndicatorState,
  updateIndicator,
  showIndicator,
  hideIndicator,
  getIndicatorState,
  isIndicatorVisible,
} from './indicator.js';
