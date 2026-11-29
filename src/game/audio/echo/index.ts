// GAME-AUDIO-ECHO/index.ts — Public API for echo effects

export {
  type EchoType,
  ECHO_TYPES,
  DEFAULT_ECHO_TYPE,
  getEchoType,
  listEchoTypes,
  defineEchoType,
  getAllEchoTypes,
} from './define.js';

export {
  createDelay,
  setDelayTime,
  getDelayTime,
} from './delay.js';

export {
  clampRepeats,
  repeatsToFeedback,
  feedbackToRepeats,
} from './repeats.js';

export {
  createFeedback,
  setFeedbackLevel,
  getFeedbackLevel,
} from './feedback.js';

export {
  applyEcho,
  applyEchoByType,
} from './apply.js';
