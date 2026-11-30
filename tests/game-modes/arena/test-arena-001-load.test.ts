// GAME-MODES-ARENA — Arena game mode loading and initialization
// spec: GAME-MODES-ARENA-R001
import { describe, it, expect, beforeEach } from 'vitest';
import { loadArena, getArenaMap, getSpawnPoints, getWeaponPickups, resetArena, type ArenaMap, type ArenaSpawnPoint, type WeaponPickup } from '../../../src/modes/arena';

describe('GAME-MODES-ARENA-R001 — Arena loading and initialization', () => {
  beforeEach(() => {
    resetArena();
  });

  it('should load an arena map and return it', () => {
    const map: ArenaMap = {
      id: 'test-arena',
      name: 'Test Arena',
      spawnPoints: [],
      weaponPickups: [],
      bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 },
    };
    const result = loadArena(map);
    expect(result).toBe(map);
  });

  it('should return the loaded map via getArenaMap', () => {
    const map: ArenaMap = {
      id: 'arena-1',
      name: 'Map One',
      spawnPoints: [],
      weaponPickups: [],
      bounds: { minX: -100, maxX: 100, minZ: -100, maxZ: 100 },
    };
    loadArena(map);
    const stored = getArenaMap();
    expect(stored).toBe(map);
  });

  it('should return spawn points from the loaded map', () => {
    const spawn1: ArenaSpawnPoint = { id: 's1', position: { x: 0, y: 0, z: 0 } };
    const spawn2: ArenaSpawnPoint = { id: 's2', position: { x: 10, y: 0, z: 10 } };
    const map: ArenaMap = {
      id: 'arena-spawns',
      name: 'Spawn Map',
      spawnPoints: [spawn1, spawn2],
      weaponPickups: [],
      bounds: { minX: 0, maxX: 50, minZ: 0, maxZ: 50 },
    };
    loadArena(map);
    const spawns = getSpawnPoints();
    expect(spawns).toHaveLength(2);
    expect(spawns[0].id).toBe('s1');
    expect(spawns[0].position.x).toBe(0);
  });

  it('should return empty spawn points when no map is loaded', () => {
    resetArena();
    expect(getSpawnPoints()).toHaveLength(0);
  });

  it('should return weapon pickups from the loaded map', () => {
    const pickup: WeaponPickup = { id: 'wp1', position: { x: 5, y: 0, z: 5 }, weaponType: 'rifle', ammo: 30 };
    const map: ArenaMap = {
      id: 'arena-weapons',
      name: 'Weapon Map',
      spawnPoints: [],
      weaponPickups: [pickup],
      bounds: { minX: 0, maxX: 50, minZ: 0, maxZ: 50 },
    };
    loadArena(map);
    const pickups = getWeaponPickups();
    expect(pickups).toHaveLength(1);
    expect(pickups[0].weaponType).toBe('rifle');
  });

  it('should return null map when nothing is loaded', () => {
    resetArena();
    expect(getArenaMap()).toBeNull();
  });

  it('should reset arena state', () => {
    const map: ArenaMap = {
      id: 'reset-test',
      name: 'Reset Me',
      spawnPoints: [],
      weaponPickups: [],
      bounds: { minX: 0, maxX: 10, minZ: 0, maxZ: 10 },
    };
    loadArena(map);
    resetArena();
    expect(getArenaMap()).toBeNull();
    expect(getSpawnPoints()).toHaveLength(0);
  });
});
