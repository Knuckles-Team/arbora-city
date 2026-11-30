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
} from './start.ts';

export {
  assignTeam,
  autoAssignTeam,
  getTeamPlayers,
  isTeamsBalanced,
  getTeamSizes,
} from './assign.ts';

export {
  recordTeamKill,
  getTeamKills,
  getKillDifference,
  getTeamTopScorer,
  resetKillCounts,
} from './kills.ts';

export {
  buildTeamScoreboard,
  getTeamScore,
  hasTeamReachedScoreLimit,
  type TeamScore,
  type TeamScoreboard,
} from './scores.ts';

export {
  spawnPlayerAtTeam,
  getTeamSpawnPoints,
  spawnAllDeadPlayers,
} from './spawn.ts';

export {
  sendTeamMessage,
  getTeamMessages,
  getRawMessageLog,
  clearChatLog,
  type TeamMessage,
} from './chat.ts';

export {
  endTDMMatch,
  shouldEndMatch,
  getEndReason,
  type TDMMatchEndResult,
} from './end.ts';

export {
  buildTDMScoreboard,
  getPlayerRank,
  getTeamRankings,
  type TDMPlayerRanking,
  type TDMScoreboardData,
} from './scoreboard.ts';
