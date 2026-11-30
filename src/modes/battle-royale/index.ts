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
} from './start.ts';

export {
  spawnZone,
  getCurrentZone,
  getDefaultZone,
  isInsideZone,
} from './zone.ts';

export {
  scheduleShrink,
  shrinkZone,
  updateShrinkCountdown,
  getShrinkCountdown,
  isShrinking,
  resetShrinkState,
} from './shrink.ts';

export {
  registerPlayer,
  applyZoneDamage,
  getPlayerHealth,
  isInSafeZone,
  getPlayersInZone,
  resetPlayerHealth,
  clearDamageState,
} from './damage.ts';

export {
  spawnLoot,
  getAvailableLoot,
  pickUpLoot,
  getAllLootIds,
  getLootDrop,
  clearLootState,
} from './loot.ts';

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
} from './eliminate.ts';

export {
  endBRMatch,
  checkEndCondition,
  getEndResult,
  isMatchEnded,
  getEndReason,
  resetMatchEnd,
} from './end.ts';

export {
  startCountdown,
  updateCountdown,
  getCountdownDisplay,
  isCountdownActive,
  getFormattedCountdown,
  cancelCountdown,
  resetCountdown,
  type BRCountdownState,
} from './countdown.ts';
