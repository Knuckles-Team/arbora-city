// GAME-GAMEMODE-VOTE-TIME — Vote time public API
// GAME-GAMEMODE-VOTE-TIME-R001 through GAME-GAMEMODE-VOTE-TIME-R003

export {
  initiateTimeVote,
  getTimeVoteState,
  voteTime,
  hasVotePassed,
  clearVoteState,
  type VoteTimeState,
  type TimeOption,
} from './initiate.ts';

export {
  getTimeOptions,
  getLeadingOption,
  getVoteProgress,
  type TimeOptionDisplay,
} from './options.ts';

export {
  updateTimeLimit,
  getTimeExtension,
  type TimeUpdateResult,
} from './update.ts';
