// GAME-MODES-CORE — All game modes public API (explicit re-exports)
// spec: GAME-MODES-ARENA-R001
// spec: GAME-MODES-BATTLE-ROYALE-R001
// spec: GAME-MODES-CTF-R001
// spec: GAME-MODES-DEFENSE-R001
// spec: GAME-MODES-FFA-R001
// spec: GAME-MODES-KING-OF-HILL-R001
// spec: GAME-MODES-RACE-R001
// spec: GAME-MODES-SURVIVAL-R001
// spec: GAME-MODES-TDM-R001

// Arena mode exports
export {
  loadArena, getArenaMap, getSpawnPoints, getWeaponPickups, resetArena,
  spawnPlayer as arenaSpawnPlayer, spawnPlayers, getRandomSpawnPoint,
  spawnWeapons, getAvailableWeapons, isWeaponAvailable, pickUpWeapon, updateRespawnTimers as arenaUpdateRespawnTimers,
  respawnPlayer as arenaRespawnPlayer, getLastRespawnPosition, getRespawnCount, clearRespawnHistory,
  recordKill as recordArenaKill, resetKillStreak, getKillCount as arenaGetKillCount, getDeathCount as arenaGetDeathCount, getTopScorer, getLeaderboard, resetArenaStats,
  configureMatchEnd, startMatch as arenaStartMatch, endArenaMatch, checkMatchEnd as arenaCheckMatchEnd, getMatchResult, isMatchEnded as isArenaMatchEnded, getElapsedTime, resetMatchEnd as resetArenaMatchEnd,
  type ArenaMap, type ArenaSpawnPoint, type WeaponPickup, type ArenaState,
  type ArenaPlayerState, type RespawnRecord,
  type ArenaMatchConfig,
} from './arena';

// Battle royale mode exports (with aliases to avoid collisions)
export {
  startBRMatch, getBRMatchState, setPlayerCount as brSetPlayerCount, getPlayerCount as brGetPlayerCount, resetBRMatch,
  spawnZone, getCurrentZone, getDefaultZone, isInsideZone,
  scheduleShrink, shrinkZone, updateShrinkCountdown, getShrinkCountdown, isShrinking, resetShrinkState,
  registerPlayer as registerBRPlayer, applyZoneDamage, getPlayerHealth, isInSafeZone, getPlayersInZone, resetPlayerHealth, clearDamageState,
  registerElimination, eliminatePlayer as eliminateBRPlayer, isEliminated, getEliminatedCount as brGetEliminatedCount, getAliveCount, isLastPlayerStanding, getEliminatedPlayers, getWinner as brGetWinner, clearPlayerRecords,
  endBRMatch, checkEndCondition as checkBRMatchEnd, getEndResult, isMatchEnded as isBRMatchEnded, getEndReason as brGetEndReason, resetMatchEnd as resetBRMatchEnd,
  startCountdown, updateCountdown, getCountdownDisplay, isCountdownActive, getFormattedCountdown, cancelCountdown, resetCountdown,
  type BRZone, type BRLootItem, type BRSettings, type BRMatchState,
  type BRCountdownState,
} from './battle-royale';

// CTF mode exports
export {
  startCTFMatch, getCTFMatchState, resetCTFMatchState,
  getTeamFlag, getFlagByBase, getAllFlags, getFlagBase,
  pickupFlag, isPlayerCarryingFlag, getFlagCarrier,
  getFlagCarryState, isMovementRestricted, getSpeedModifier, canPlayerAct,
  dropFlagOnElimination, dropFlagAtPosition,
  scoreFlagReturn, getFlagScores, hasTeamReachedScoreLimit as ctfHasTeamReachedScoreLimit,
  resetFlags,
  endCTFMatch, shouldEndMatch as ctfShouldEndMatch, type CTFMatchEndResult,
  type CTFBase, type CTFFlag, type CTFPlayerState, type CTFMatchState,
  type FlagCarryState,
} from './ctf';

// Defense mode exports
export {
  startDefenseMatch, getDefenseState, getBase, resetDefense,
  defineBase, getBasePosition, getBaseRadius, getBaseMaxHealth, isInsideBase,
  spawnWave as defenseSpawnWave, getSpawnedWaves, getWave, startWave, getNextWaveNumber, getCurrentWave, advanceWave, clearWaves,
  deployTurret, getDeployedTurrets, getTurretCount, canDeployAt, getTurret, damageTurret, clearTurrets,
  damageBase, getBaseHealth, getBaseHealthPercent, isBaseDestroyed, repairBase, getBaseState, resetBaseHealth,
  endDefenseMatch, checkEndCondition as checkDefenseMatchEnd, getEndState as getDefenseEndState, isMatchEnded as isDefenseMatchEnded, getEndReason as defenseGetEndReason, getWavesSurvived, resetEndState as defenseResetEndState,
  type DefenseBase, type DefenseSettings, type DefenseMatchState,
  type EnemySpawn, type EnemyWave, type DeployedTurret,
  type DefenseEndState,
} from './defense';

// FFA mode exports
export {
  startFFAMatch, getFFAMatchState, resetFFAMatchState,
  recordKill as recordFFAKill, getPlayerKills, getTotalKills, getKillCountFromState, getKillLeaderboard,
  recordDeath, getPlayerDeaths, getDeathCountFromState, getTotalDeaths, getKDRatio,
  spawnPlayer as ffaSpawnPlayer, spawnAllPlayers, getPlayerSpawn,
  eliminatePlayer as eliminateFFAPlayer, isPlayerEliminated, getEliminatedCount as ffaGetEliminatedCount, getRemainingPlayers, isLastManStanding, getLastManStanding,
  respawnPlayer as ffaRespawnPlayer, updateRespawnTimers as ffaUpdateRespawnTimers, getRespawnRemaining, isRespawnReady,
  endFFAMatch, shouldEndOnTimer, shouldEndOnElimination,
  buildScoreboard, getPlayerScoreboardPosition, getTopPlayers,
  type FFAMatchState, type FFAPlayerState, type FFASettings, type MatchEndResult, type FFARankingEntry,
  type ScoreboardEntry, type ScoreboardData,
} from './ffa';

// King of the Hill exports
export {
  startKOTHMatch, getKOTHState, resetKOTH,
  defineHill, getHills, getActiveHill, isInHill, getHill, clearHills,
  beginCapture, updateCapture, getCaptureProgress, isCaptured, getCapturingTeam, cancelCapture, resetCapture,
  startHoldTimer, updateHoldTimer, getHoldTime, getFormattedHoldTime, shouldAwardPoints, resetHoldTimer,
  awardHoldPoints, getRedScore, getBlueScore, getLeadingTeam, getScoreDifference, hasTeamReachedMax, getScoreDisplay,
  switchHill, getNextHill, getAllHillPositions, activateAllHills,
  endKOTHMatch, checkMatchEnd as checkKOTHMatchEnd, getEndState as getKOTHEndState, isMatchEnded as isKOTHMatchEnded, getWinner as getKOTHWinner, getEndReason as kothGetEndReason, resetEndState as kothResetEndState,
  type KingOfHillSettings, type KOTHMatchState, type KOTHill,
  type CaptureState, type KOTHMatchEndState,
} from './king-of-hill';

// Race mode exports
export {
  startRaceMatch, getRaceState, getElapsedTime as getRaceElapsedTime, resetRace,
  defineCheckpoints, getCheckpoints, getActiveCheckpoint, advanceCheckpoint, isNearCheckpoint, getCheckpointCount, clearCheckpoints,
  startLapTimer, recordLapTime, getBestLapTime, getCurrentLapTime, getLapCount, getAllLapRecords, getLeader as getRaceLeader, clearLapRecords,
  completeLap, getLapCount as getLapCompletions, getAllCompletions, getLastLap, isRaceComplete, clearCompletions,
  getRacePositions, getPlayerPosition, getLeaderPosition, getPositionDisplay,
  endRace, checkEndCondition as checkRaceMatchEnd, getEndState as getRaceEndState, isMatchEnded as isRaceMatchEnded, getWinner as getRaceWinner, getResults, resetEndState as raceResetEndState,
  type RaceSettings, type RaceMatchState, type RaceCheckpoint,
  type PlayerLapRecord, type LapCompletion,
  type RacePositionEntry, type RaceEndState,
} from './race';

// Survival mode exports
export {
  startSurvivalMatch, getSurvivalState, setPlayerCount as survivalSetPlayerCount, getPlayerCount as survivalGetPlayerCount, resetSurvival,
  spawnWave as survivalSpawnWave, getCurrentWaveEnemies, getEnemyCount, removeEnemy, isWaveComplete, clearEnemies,
  increaseDifficulty, getDifficulty, setDifficultyScale, getBaseDifficulty, resetDifficulty,
  recordKill as recordSurvivalKill, getWaveKills, getPlayerKills as getSurvivalPlayerKills, getTotalKills as getSurvivalTotalKills, getKillsPerWave, resetKills,
  completeWave, getWaveCompleteState, isWaveCompleted, getCompletedWave, resetWaveComplete,
  eliminatePlayer as eliminateSurvivalPlayer, getEliminatedCount as survivalGetEliminatedCount, getAlivePlayers, isLastPlayerAlive,
  endSurvivalRun, checkEndCondition as checkSurvivalMatchEnd, getEndState as getSurvivalEndState, isMatchEnded as isSurvivalMatchEnded, resetEndState as survivalResetEndState,
  getSurvivalStats, getWavesSurvived as getSurvivalWavesSurvived, getAvgKillsPerWave, getBestWave,
  type SurvivalSettings, type SurvivalMatchState, type SurvivalEnemy,
  type WaveCompleteState, type SurvivalEndState, type SurvivalStats, type SurvivalPlayerRecord,
} from './survival';

// TDM mode exports (pre-existing, with aliases to avoid collisions)
export { startTDMMatch, getTDMMatchState, resetTDMMatchState, getRedTeamCount, getBlueTeamCount, type TDMSpawnPoint, type TDMSettings, type TDMPlayerState, type TDMMatchState } from './tdm';
export { assignTeam, autoAssignTeam, getTeamPlayers, isTeamsBalanced, getTeamSizes } from './tdm';
export { recordTeamKill, getTeamKills, getKillDifference, getTeamTopScorer, resetKillCounts, getTeamKills as tdmGetTeamKills } from './tdm';
export { buildTeamScoreboard, getTeamScore, hasTeamReachedScoreLimit as tdmHasTeamReachedScoreLimit, type TeamScore, type TeamScoreboard } from './tdm';
export { spawnPlayerAtTeam, getTeamSpawnPoints, spawnAllDeadPlayers } from './tdm';
export { sendTeamMessage, getTeamMessages, getRawMessageLog, clearChatLog, type TeamMessage } from './tdm';
export { endTDMMatch as tdmEndMatch, shouldEndMatch as tdmShouldEndMatch, getEndReason as tdmGetEndReason, type TDMMatchEndResult } from './tdm';
export { buildTDMScoreboard, getPlayerRank, getTeamRankings, type TDMPlayerRanking, type TDMScoreboardData } from './tdm';
