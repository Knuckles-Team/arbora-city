// GAME-GAMEMODE-VOTE-MAP — Vote map public API
// GAME-GAMEMODE-VOTE-MAP-R001 through GAME-GAMEMODE-VOTE-MAP-R003

export {
  presentOptions,
  getVoteOptions,
  getLeadingMap,
  clearVoteState,
  type MapOption,
  type VoteMapState,
} from './options.ts';

export {
  collectVote,
  getVoteCount,
  getAllVotes,
} from './collect.ts';

export {
  changeMap,
  hasMajority,
  type MapChangeResult,
} from './change.ts';
