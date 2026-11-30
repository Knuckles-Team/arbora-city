// GAME-MODES-ARENA — Arena game mode public API
// GAME-MODES-ARENA-R001 through GAME-MODES-ARENA-R006

export {
  loadArena,
  getArenaMap,
  getSpawnPoints,
  getWeaponPickups,
  resetArena,
  type ArenaMap,
  type ArenaSpawnPoint,
  type WeaponPickup,
  type ArenaState,
} from './load';

export { type WorldPosition } from '../../types/mode.js';

export {
  spawnPlayer,
  spawnPlayers,
  getRandomSpawnPoint,
  type ArenaPlayerState,
} from './spawn';

export {
  spawnWeapons,
  getAvailableWeapons,
  isWeaponAvailable,
  pickUpWeapon,
  updateRespawnTimers,
  clearWeaponPickups,
} from './weapons';

export {
  respawnPlayer,
  getLastRespawnPosition,
  getRespawnCount,
  clearRespawnHistory,
  type RespawnRecord,
} from './respawn';

export {
  recordKill,
  resetKillStreak,
  getKillCount,
  getDeathCount,
  getTopScorer,
  getLeaderboard,
  resetArenaStats,
} from './stats';

export {
  configureMatchEnd,
  startMatch,
  endArenaMatch,
  checkMatchEnd,
  getMatchResult,
  isMatchEnded,
  getElapsedTime,
  resetMatchEnd,
  type ArenaMatchConfig,
} from './end';
