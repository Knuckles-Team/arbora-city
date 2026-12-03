// GAME-MODES-TDM — Team deathmatch game mode public API
// CITY-ONLINE-R007.3 through CITY-ONLINE-R007.3

export {
  startTDMMatch,
  getTDMMatchState,
  resetTDMMatchState,
  getRedTeamCount,
  getBlueTeamCount,
  type TDMSpawnPoint,
  type TDMSettings,
  type TDMPlayerState,
  type TDMMatchState,
} from './start';

export {
  assignTeam,
  autoAssignTeam,
  getTeamPlayers,
  isTeamsBalanced,
  getTeamSizes,
} from './assign';

export {
  recordTeamKill,
  getTeamKills,
  getKillDifference,
  getTeamTopScorer,
  resetKillCounts,
} from './kills';

export {
  buildTeamScoreboard,
  getTeamScore,
  hasTeamReachedScoreLimit,
  type TeamScore,
  type TeamScoreboard,
} from './scores';

export {
  spawnPlayerAtTeam,
  getTeamSpawnPoints,
  spawnAllDeadPlayers,
} from './spawn';

export {
  sendTeamMessage,
  getTeamMessages,
  getRawMessageLog,
  clearChatLog,
  type TeamMessage,
} from './chat';

export {
  endTDMMatch,
  shouldEndMatch,
  getEndReason,
  type TDMMatchEndResult,
} from './end';

export {
  buildTDMScoreboard,
  getPlayerRank,
  getTeamRankings,
  type TDMPlayerRanking,
  type TDMScoreboardData,
} from './scoreboard';
