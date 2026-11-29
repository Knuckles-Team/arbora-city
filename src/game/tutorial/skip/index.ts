// GAME-TUTORIAL-SKIP — Tutorial skip public API
// GAME-TUTORIAL-SKIP-R001 through GAME-TUTORIAL-SKIP-R003

export {
  shouldShowSkip,
  getSkipText,
  isSkipAvailable,
} from './display';

export {
  persistSkip,
  isSkipped,
  getSkipTimestamp,
  clearRecord,
} from './persist';

export {
  restartTutorial,
  canRestart,
} from './restart';
