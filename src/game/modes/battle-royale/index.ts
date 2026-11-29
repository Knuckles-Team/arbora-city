// GAME-MODES-BATTLE-ROYALE — Battle royale game mode public API
// GAME-MODES-BATTLE-ROYALE-R001 through GAME-MODES-BATTLE-ROYALE-R008

export {
  startBRMatch,
  getBRMatchState,
  setPlayerCount,
  getPlayerCount,
  resetBRMatch,
  type BRZone,
  type BRLootItem,
  type BRSettings,
  type BRMatchState,
} from './start';

export {
  spawnZone,
  getCurrentZone,
  getDefaultZone,
  isInsideZone,
} from './zone';

export {
  scheduleShrink,
  shrinkZone,
  updateShrinkCountdown,
  getShrinkCountdown,
  isShrinking,
  resetShrinkState,
} from './shrink';

export {
  registerPlayer,
  applyZoneDamage,
  getPlayerHealth,
  isInSafeZone,
  getPlayersInZone,
  resetPlayerHealth,
  clearDamageState,
} from './damage';

export {
  spawnLoot,
  getAvailableLoot,
  pickUpLoot,
  getAllLootIds,
  getLootDrop,
  clearLootState,
} from './loot';

export {
  registerPlayer as registerElimination,
  eliminatePlayer,
  isEliminated,
  getEliminatedCount,
  getAliveCount,
  isLastPlayerStanding,
  getEliminatedPlayers,
  getWinner,
  clearPlayerRecords,
} from './eliminate';

export {
  endBRMatch,
  checkEndCondition,
  getEndResult,
  isMatchEnded,
  getEndReason,
  resetMatchEnd,
} from './end';

export {
  startCountdown,
  updateCountdown,
  getCountdownDisplay,
  isCountdownActive,
  getFormattedCountdown,
  cancelCountdown,
  resetCountdown,
  type BRCountdownState,
} from './countdown';
