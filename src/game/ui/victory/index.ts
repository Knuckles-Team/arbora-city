// <GAME-UI-VICTORY-R001>
// <GAME-UI-VICTORY-R002>
// <GAME-UI-VICTORY-R003>
// <GAME-UI-VICTORY-R004>
// <GAME-UI-VICTORY-R005>
// Victory screen public API

export {
  createVictoryScreen,
  type VictoryConfig,
  type VictoryState,
} from './show.js';

export {
  createMatchResults,
  type MatchResult,
  type MatchResultsState,
} from './results.js';

export {
  createPlayerStats,
  type PlayerStats,
  type PlayerStatsState,
} from './player-stats.js';

export {
  createReplay,
  type ReplayConfig,
  type ReplayState,
} from './replay.js';

export {
  createContinueOption,
  type ContinueConfig,
  type ContinueState,
} from './continue.js';
