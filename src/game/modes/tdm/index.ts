// GAME-MODES-TDM — Team deathmatch game mode public API
// GAME-MODES-TDM-R001 through GAME-MODES-TDM-R008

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
