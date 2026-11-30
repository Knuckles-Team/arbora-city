// GAME-MODES-SURVIVAL — Survival game mode public API (combined)
// GAME-MODES-SURVIVAL-R001 through GAME-MODES-SURVIVAL-R008

export {
  startSurvivalMatch,
  getSurvivalState,
  setPlayerCount,
  getPlayerCount,
  resetSurvival,
  type SurvivalSettings,
  type SurvivalMatchState,
} from './start.ts';

export {
  spawnWave,
  getCurrentWaveEnemies,
  getEnemyCount,
  removeEnemy,
  isWaveComplete,
  clearEnemies,
  type SurvivalEnemy,
} from './wave.ts';

export {
  increaseDifficulty,
  getDifficulty,
  setDifficultyScale,
  getBaseDifficulty,
  resetDifficulty,
} from './difficulty.ts';

export {
  recordKill,
  getWaveKills,
  getPlayerKills,
  getTotalKills,
  getKillsPerWave,
  resetKills,
} from './kills.ts';

export {
  completeWave,
  getWaveCompleteState,
  isWaveCompleted,
  getCompletedWave,
  resetWaveComplete,
  type WaveCompleteState,
} from './complete.ts';

export {
  eliminatePlayer,
  getEliminatedCount,
  getAlivePlayers,
  isLastPlayerAlive,
  type SurvivalPlayerRecord,
} from './eliminate.ts';

export {
  endSurvivalRun,
  checkEndCondition,
  getEndState,
  isMatchEnded,
  resetEndState,
  type SurvivalEndState,
} from './end.ts';

export {
  getSurvivalStats,
  getWavesSurvived,
  getAvgKillsPerWave,
  getBestWave,
  type SurvivalStats,
} from './stats.ts';
