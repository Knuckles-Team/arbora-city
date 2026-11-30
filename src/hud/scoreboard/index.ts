// Scoreboard HUD subsystem public API
// GAME-HUD-SCOREBOARD

export {
  toggleScoreboard,
  isScoreboardVisible,
  createScoreboardState,
  ToggleOptions,
} from './toggle.ts';
export {
  updatePlayerStats,
  getPlayerStats,
  getAllPlayerStats,
  StatsOptions,
} from './stats.ts';
export {
  sortScoreboard,
  getSortColumns,
  SortOptions,
} from './sort.ts';
export {
  getTeamScores,
  getTeamScore,
  getWinningTeam,
} from './team.ts';
