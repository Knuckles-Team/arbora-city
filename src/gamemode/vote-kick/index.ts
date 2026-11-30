// GAME-GAMEMODE-VOTE-KICK — Vote kick public API
// GAME-GAMEMODE-VOTE-KICK-R001 through GAME-GAMEMODE-VOTE-KICK-R003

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
} from './initiate.ts';

export {
  getVoteKickDisplay,
  getVoteProgress,
  getTimeRemaining,
  type VoteKickDisplay,
} from './display.ts';

export {
  resolveVoteKick,
  executeKick,
  type VoteResult,
} from './resolve.ts';
