// GAME-TUTORIAL-SKIP — Tutorial skip public API
// CITY-PROGRESSION-R006.5 through CITY-PROGRESSION-R006.5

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
