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
} from './load.ts';

export { type WorldPosition } from '../../types/mode.js.ts';

export {
  spawnPlayer,
  spawnPlayers,
  getRandomSpawnPoint,
  type ArenaPlayerState,
} from './spawn.ts';

export {
  spawnWeapons,
  getAvailableWeapons,
  isWeaponAvailable,
  pickUpWeapon,
  updateRespawnTimers,
  clearWeaponPickups,
} from './weapons.ts';

export {
  respawnPlayer,
  getLastRespawnPosition,
  getRespawnCount,
  clearRespawnHistory,
  type RespawnRecord,
} from './respawn.ts';

export {
  recordKill,
  resetKillStreak,
  getKillCount,
  getDeathCount,
  getTopScorer,
  getLeaderboard,
  resetArenaStats,
} from './stats.ts';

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
} from './end.ts';
