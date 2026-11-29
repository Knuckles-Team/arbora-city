// GAME-MODES-ARENA-R001 — Load an arena map with spawn points and weapon pickups

export interface ArenaSpawnPoint {
  id: string;
  position: { x: number; y: number; z: number };
}

export interface WeaponPickup {
  id: string;
  position: { x: number; y: number; z: number };
  weaponType: string;
  ammo: number;
}

export interface ArenaMap {
  id: string;
  name: string;
  spawnPoints: ArenaSpawnPoint[];
  weaponPickups: WeaponPickup[];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export interface ArenaState {
  map: ArenaMap | null;
  status: 'idle' | 'loading' | 'loaded';
}

export interface WorldPosition {
  x: number;
  y: number;
  z: number;
}

const state: ArenaState = { map: null, status: 'idle' };

/**
 * Load an arena map with spawn points and weapon pickups.
 * GAME-MODES-ARENA-R001
 */
export function loadArena(map: ArenaMap): ArenaMap {
  state.map = map;
  state.status = 'loaded';
  return map;
}

/**
 * Get the currently loaded arena map.
 */
export function getArenaMap(): ArenaMap | null {
  return state.map;
}

/**
 * Get all spawn points for the loaded arena.
 */
export function getSpawnPoints(): ArenaSpawnPoint[] {
  return state.map?.spawnPoints ?? [];
}

/**
 * Get all weapon pickup locations.
 */
export function getWeaponPickups(): WeaponPickup[] {
  return state.map?.weaponPickups ?? [];
}

/**
 * Reset the arena state (for testing).
 */
export function resetArena(): void {
  state.map = null;
  state.status = 'idle';
}
