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
} from './start.ts';

export {
  showStep,
  getCurrentStep,
  getStepCount,
  getCurrentStepNumber,
} from './show.ts';

export {
  advanceStep,
  hasMoreSteps,
  getNextStep,
} from './advance.ts';

export {
  skipTutorial,
  wasSkipped,
  canSkip,
} from './skip.ts';

export {
  completeTutorial,
  isComplete,
  forceComplete,
} from './complete.ts';

export {
  getProgress,
  isStepCompleted,
  isAllCompleted,
} from './track.ts';

export {
  repeatStep,
  getRepeatableSteps,
} from './repeat.ts';

export {
  registerTrigger,
  triggerByAction,
  getTriggers,
  clearTriggers,
  type ActionTrigger,
} from './action.ts';
