// GAME-TUTORIAL-CORE — Tutorial system public API
// GAME-TUTORIAL-CORE-R001 through GAME-TUTORIAL-CORE-R008

export {
  startTutorial,
  getTutorialState,
  setSteps,
  isTutorialActive,
  isTutorialCompleted,
  resetTutorial,
  type TutorialStep,
  type TutorialState,
} from './start';

export {
  showStep,
  getCurrentStep,
  getStepCount,
  getCurrentStepNumber,
} from './show';

export {
  advanceStep,
  hasMoreSteps,
  getNextStep,
} from './advance';

export {
  skipTutorial,
  wasSkipped,
  canSkip,
} from './skip';

export {
  completeTutorial,
  isComplete,
  forceComplete,
} from './complete';

export {
  getProgress,
  isStepCompleted,
  isAllCompleted,
} from './track';

export {
  repeatStep,
  getRepeatableSteps,
} from './repeat';

export {
  registerTrigger,
  triggerByAction,
  getTriggers,
  clearTriggers,
  type ActionTrigger,
} from './action';
