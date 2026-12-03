// GAME-GAMEMODE-VOTE-MAP — Vote map public API
// CITY-ONLINE-R008.2 through CITY-ONLINE-R008.2

export {
  presentOptions,
  getVoteOptions,
  getLeadingMap,
  clearVoteState,
  type MapOption,
  type VoteMapState,
} from './options';

export {
  collectVote,
  getVoteCount,
  getAllVotes,
} from './collect';

export {
  changeMap,
  hasMajority,
  type MapChangeResult,
} from './change';
