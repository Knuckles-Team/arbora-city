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
} from './start';

export {
  recordKill,
  getPlayerKills,
  getTotalKills,
  getKillCountFromState,
  getKillLeaderboard,
} from './kills';

export {
  recordDeath,
  getPlayerDeaths,
  getDeathCountFromState,
  getTotalDeaths,
  getKDRatio,
} from './deaths';

export {
  spawnPlayer,
  spawnAllPlayers,
  getPlayerSpawn,
} from './spawn';

export {
  eliminatePlayer,
  isPlayerEliminated,
  getEliminatedCount,
  getRemainingPlayers,
  isLastManStanding,
  getLastManStanding,
} from './eliminate';

export {
  respawnPlayer,
  updateRespawnTimers,
  getRespawnRemaining,
  isRespawnReady,
} from './respawn';

export {
  endFFAMatch,
  shouldEndOnTimer,
  shouldEndOnElimination,
} from './end';

export {
  buildScoreboard,
  getPlayerScoreboardPosition,
  getTopPlayers,
  type ScoreboardEntry,
  type ScoreboardData,
} from './scoreboard';
