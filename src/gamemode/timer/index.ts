// GAME-GAMEMODE-TIMER — Match timer public API
// GAME-GAMEMODE-TIMER-R001 through GAME-GAMEMODE-TIMER-R004

export {
  startTimer,
  getTimerState,
  pauseTimer,
  resumeTimer,
  stopTimer,
  getRemainingTime,
  resetTimer,
  type MatchTimer,
} from './start';

export {
  getTimerDisplay,
  getRemainingSeconds,
  shouldFlash,
  type TimerDisplay,
} from './display';

export {
  registerThreshold,
  checkThresholds,
  isTriggered,
  clearThresholds,
  type TimeThreshold,
} from './event';

export {
  endMatchOnTimer,
  checkTimerEnd,
  getEndState,
  isMatchEnded,
  resetEndState,
  type TimerEndState,
} from './end';
