// GAME-GAMEMODE-VOTE-KICK — Vote kick public API
// CITY-ONLINE-R008.2 through CITY-ONLINE-R008.2

export {
  initiateVoteKick,
  getVoteKickState,
  voteKick,
  hasVotePassed,
  hasVoteTimedOut,
  resolveVote,
  cancelVote,
  clearVote,
  type VoteKickState,
} from './initiate';

export {
  getVoteKickDisplay,
  getVoteProgress,
  getTimeRemaining,
  type VoteKickDisplay,
} from './display';

export {
  resolveVoteKick,
  executeKick,
  type VoteResult,
} from './resolve';
