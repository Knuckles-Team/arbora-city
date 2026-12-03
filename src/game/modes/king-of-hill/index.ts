// GAME-MODES-KING-OF-HILL — King of the hill game mode public API
// CITY-ONLINE-R007.6 through CITY-ONLINE-R007.6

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
