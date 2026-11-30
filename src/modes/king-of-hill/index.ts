// GAME-MODES-KING-OF-HILL — King of the hill game mode public API
// GAME-MODES-KING-OF-HILL-R001 through GAME-MODES-KING-OF-HILL-R007

export {
  startKOTHMatch,
  getKOTHState,
  resetKOTH,
  type KingOfHillSettings,
  type KOTHMatchState,
} from './start.ts';

export {
  defineHill,
  getHills,
  getActiveHill,
  isInHill,
  getHill,
  clearHills,
  type KOTHill,
} from './hill.ts';

export {
  beginCapture,
  updateCapture,
  getCaptureProgress,
  isCaptured,
  getCapturingTeam,
  cancelCapture,
  resetCapture,
  type CaptureState,
} from './capture.ts';

export {
  startHoldTimer,
  updateHoldTimer,
  getHoldTime,
  getFormattedHoldTime,
  shouldAwardPoints,
  resetHoldTimer,
} from './hold.ts';

export {
  awardHoldPoints,
  getRedScore,
  getBlueScore,
  getLeadingTeam,
  getScoreDifference,
  hasTeamReachedMax,
  getScoreDisplay,
} from './score.ts';

export {
  switchHill,
  getNextHill,
  getAllHillPositions,
  activateAllHills,
} from './switch.ts';

export {
  endKOTHMatch,
  checkMatchEnd,
  getEndState,
  isMatchEnded,
  getWinner,
  getEndReason,
  resetEndState,
  type KOTHMatchEndState,
} from './end.ts';
