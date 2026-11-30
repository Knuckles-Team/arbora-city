// GAME-GAMEMODE-CORE — All game mode subsystems public API (explicit re-exports)
// GAME-GAMEMODE-CORE-R001

export {
  joinAsSpectator, leaveSpectator, isSpectating, getSpectators, resetSpectate,
  getSpectatorList, getSpectatorCount, getSpectator, isSpectator,
  switchTarget, getTarget, getAvailableTargets,
  enableFreeCamera, disableFreeCamera, moveFreeCamera, rotateFreeCamera, getFreeCameraState, isFreeCameraActive, resetFreeCamera,
  type SpectatorPlayer, type SpectateState, type SpectatorListItem, type FreeCameraState,
} from './spectate-join.ts';

export {
  requestSwap, getPendingRequests, acceptSwap, rejectSwap, isOnCooldown, getCooldownRemaining, resetSwaps,
  rebalanceTeams, needsRebalance, getRebalanceRecommendation,
  confirmSwap, getConfirmation, isSwapConfirmed, clearConfirmations,
  resetPlayerPosition, getResetPosition, wasReset, clearResets,
  type TeamSwapRequest, type SwapConfirmation, type PlayerReset,
  type TeamSizes,
} from './team-swap.ts';

export {
  startTimer, getTimerState, pauseTimer, resumeTimer, stopTimer, getRemainingTime, resetTimer,
  getTimerDisplay, getRemainingSeconds, shouldFlash,
  registerThreshold, checkThresholds, isTriggered, clearThresholds,
  endMatchOnTimer, checkTimerEnd, getEndState, isMatchEnded, resetEndState,
  type MatchTimer, type TimerDisplay, type TimeThreshold, type TimerEndState,
} from './timer.ts';

export {
  initiateVoteKick, getVoteKickState, voteKick, hasVotePassed as hasKickVotePassed, hasVoteTimedOut, resolveVote, cancelVote, clearVote,
  getVoteKickDisplay, getVoteProgress as getKickVoteProgress, getTimeRemaining,
  resolveVoteKick, executeKick,
  type VoteKickState, type VoteKickDisplay, type VoteResult,
} from './vote-kick.ts';

export {
  presentOptions, getVoteOptions, getLeadingMap,
  collectVote, getVoteCount, getAllVotes,
  changeMap, hasMajority,
  type MapOption, type VoteMapState, type MapChangeResult,
} from './vote-map.ts';

export {
  initiateTimeVote, getTimeVoteState, voteTime, hasVotePassed as hasTimeVotePassed,
  getTimeOptions, getLeadingOption, getVoteProgress as getTimeVoteProgress,
  updateTimeLimit, getTimeExtension,
  type VoteTimeState, type TimeOption, type TimeOptionDisplay, type TimeUpdateResult,
} from './vote-time.ts';
