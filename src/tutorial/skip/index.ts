// GAME-TUTORIAL-SKIP — Tutorial skip public API
// GAME-TUTORIAL-SKIP-R001 through GAME-TUTORIAL-SKIP-R003

export {
  shouldShowSkip,
  getSkipText,
  isSkipAvailable,
} from './display.ts';

export {
  persistSkip,
  isSkipped,
  getSkipTimestamp,
  clearRecord,
} from './persist.ts';

export {
  restartTutorial,
  canRestart,
} from './restart.ts';
