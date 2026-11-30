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
} from './start.ts';

export {
  getTeamFlag,
  getFlagByBase,
  getAllFlags,
  getFlagBase,
} from './place.ts';

export {
  pickupFlag,
  isPlayerCarryingFlag,
  getFlagCarrier,
} from './pickup.ts';

export {
  getFlagCarryState,
  isMovementRestricted,
  getSpeedModifier,
  canPlayerAct,
  type FlagCarryState,
} from './carry.ts';

export {
  dropFlagOnElimination,
  dropFlagAtPosition,
} from './drop.ts';

export {
  scoreFlagReturn,
  getFlagScores,
  hasTeamReachedScoreLimit,
} from './return.ts';

export {
  resetFlags,
} from './reset.ts';

export {
  endCTFMatch,
  shouldEndMatch,
  type CTFMatchEndResult,
} from './end.ts';
