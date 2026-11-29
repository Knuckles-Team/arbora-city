// GAME-MODES-CTF — Capture the flag game mode public API
// GAME-MODES-CTF-R001 through GAME-MODES-CTF-R008

export {
  startCTFMatch,
  getCTFMatchState,
  resetCTFMatchState,
  type CTFBase,
  type CTFFlag,
  type CTFPlayerState,
  type CTFMatchState,
} from './start';

export {
  getTeamFlag,
  getFlagByBase,
  getAllFlags,
  getFlagBase,
} from './place';

export {
  pickupFlag,
  isPlayerCarryingFlag,
  getFlagCarrier,
} from './pickup';

export {
  getFlagCarryState,
  isMovementRestricted,
  getSpeedModifier,
  canPlayerAct,
  type FlagCarryState,
} from './carry';

export {
  dropFlagOnElimination,
  dropFlagAtPosition,
} from './drop';

export {
  scoreFlagReturn,
  getFlagScores,
  hasTeamReachedScoreLimit,
} from './return';

export {
  resetFlags,
} from './reset';

export {
  endCTFMatch,
  shouldEndMatch,
  type CTFMatchEndResult,
} from './end';
