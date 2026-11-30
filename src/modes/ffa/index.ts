// GAME-MODES-FFA — Free-for-all game mode public API
// GAME-MODES-FFA-R001 through GAME-MODES-FFA-R008

export {
  startFFAMatch,
  getFFAMatchState,
  resetFFAMatchState,
  isMatchActive,
  type FFAMatchState,
  type FFAPlayerState,
  type FFASettings,
  type WorldPosition,
  type MatchEndResult,
  type FFARankingEntry,
} from './start.ts';

export {
  recordKill,
  getPlayerKills,
  getTotalKills,
  getKillCountFromState,
  getKillLeaderboard,
} from './kills.ts';

export {
  recordDeath,
  getPlayerDeaths,
  getDeathCountFromState,
  getTotalDeaths,
  getKDRatio,
} from './deaths.ts';

export {
  spawnPlayer,
  spawnAllPlayers,
  getPlayerSpawn,
} from './spawn.ts';

export {
  eliminatePlayer,
  isPlayerEliminated,
  getEliminatedCount,
  getRemainingPlayers,
  isLastManStanding,
  getLastManStanding,
} from './eliminate.ts';

export {
  respawnPlayer,
  updateRespawnTimers,
  getRespawnRemaining,
  isRespawnReady,
} from './respawn.ts';

export {
  endFFAMatch,
  shouldEndOnTimer,
  shouldEndOnElimination,
} from './end.ts';

export {
  buildScoreboard,
  getPlayerScoreboardPosition,
  getTopPlayers,
  type ScoreboardEntry,
  type ScoreboardData,
} from './scoreboard.ts';
