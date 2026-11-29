// Scoreboard HUD subsystem public API
// GAME-HUD-SCOREBOARD

export {
  toggleScoreboard,
  isScoreboardVisible,
  createScoreboardState,
  type ToggleOptions,
} from './toggle';
export {
  updatePlayerStats,
  getPlayerStats,
  getAllPlayerStats,
  type StatsOptions,
} from './stats';
export {
  sortScoreboard,
  getSortColumns,
  type SortOptions,
} from './sort';
export {
  getTeamScores,
  getTeamScore,
  getWinningTeam,
} from './team';
