// GAME-GAMEMODE-VOTE-TIME — Vote time public API
// CITY-ONLINE-R008.2 through CITY-ONLINE-R008.2

export {
  initiateTimeVote,
  getTimeVoteState,
  voteTime,
  hasVotePassed,
  clearVoteState,
  type VoteTimeState,
  type TimeOption,
} from './initiate';

export {
  getTimeOptions,
  getLeadingOption,
  getVoteProgress,
  type TimeOptionDisplay,
} from './options';

export {
  updateTimeLimit,
  getTimeExtension,
  type TimeUpdateResult,
} from './update';
