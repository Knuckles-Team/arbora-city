// GAME-AUDIO-PAUSE/index.ts — Public API for audio pause/resume

export {
  pauseAllAudio,
  isAllPaused,
  pauseNode,
  pauseState,
} from './pause.js';

export {
  resumeAllAudio,
  resumeNode,
} from './resume.js';

export {
  getPauseState,
  setPauseState,
  togglePauseState,
  isNodePaused,
  markNodePaused,
  markNodeUnpaused,
} from './state.js';
