// GAME-MODES-KING-OF-HILL — King of the hill game mode public API
// GAME-MODES-KING-OF-HILL-R001 through GAME-MODES-KING-OF-HILL-R007

export {
  startKOTHMatch,
  getKOTHState,
  resetKOTH,
  type KingOfHillSettings,
  type KOTHMatchState,
} from './start';

export {
  defineHill,
  getHills,
  getActiveHill,
  isInHill,
  getHill,
  clearHills,
  type KOTHill,
} from './hill';

export {
  beginCapture,
  updateCapture,
  getCaptureProgress,
  isCaptured,
  getCapturingTeam,
  cancelCapture,
  resetCapture,
  type CaptureState,
} from './capture';

export {
  startHoldTimer,
  updateHoldTimer,
  getHoldTime,
  getFormattedHoldTime,
  shouldAwardPoints,
  resetHoldTimer,
} from './hold';

export {
  awardHoldPoints,
  getRedScore,
  getBlueScore,
  getLeadingTeam,
  getScoreDifference,
  hasTeamReachedMax,
  getScoreDisplay,
} from './score';

export {
  switchHill,
  getNextHill,
  getAllHillPositions,
  activateAllHills,
} from './switch';

export {
  endKOTHMatch,
  checkMatchEnd,
  getEndState,
  isMatchEnded,
  getWinner,
  getEndReason,
  resetEndState,
  type KOTHMatchEndState,
} from './end';
