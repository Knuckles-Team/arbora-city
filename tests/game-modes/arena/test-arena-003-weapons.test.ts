// GAME-MODES-ARENA — Arena weapons and pickups
// spec: GAME-MODES-ARENA-R003
import { describe, it, expect, beforeEach } from 'vitest';
import { spawnWeapons, getAvailableWeapons, isWeaponAvailable, pickUpWeapon, updateRespawnTimers, resetArena, loadArena, clearWeaponPickups } from '../../../src/modes/arena';

function createMapWithWeapons(count: number) {
  return {
    id: 'weapon-map',
    name: 'Weapon Map',
    spawnPoints: [],
    weaponPickups: Array.from({ length: count }, (_, i) => ({
      id: `weapon-${i}`,
      position: { x: i * 10, y: 0, z: i * 10 },
      weaponType: i % 2 === 0 ? 'rifle' : 'shotgun',
      ammo: 30 + i * 10,
    })),
    bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 },
  };
}

describe('GAME-MODES-ARENA-R003 — Arena weapons and pickups', () => {
  beforeEach(async () => {
    const { resetArena: resetAll } = await import('../../../src/modes/arena/load');
    resetAll();
    clearWeaponPickups();
  });

  it('should spawn weapons at pickup locations', async () => {
    loadArena(createMapWithWeapons(5));
    const weapons = spawnWeapons();
    expect(weapons).toHaveLength(5);
  });

  it('should list available weapons after spawning', async () => {
    loadArena(createMapWithWeapons(3));
    spawnWeapons();
    const available = getAvailableWeapons();
    expect(available).toHaveLength(3);
  });

  it('should check if a specific weapon is available', async () => {
    loadArena(createMapWithWeapons(3));
    spawnWeapons();
    expect(isWeaponAvailable('weapon-0')).toBe(true);
    expect(isWeaponAvailable('weapon-99')).toBe(false);
  });

  it('should mark a weapon as picked up', async () => {
    loadArena(createMapWithWeapons(2));
    spawnWeapons();
    const result = pickUpWeapon('weapon-0');
    expect(result).toBe(true);
    expect(isWeaponAvailable('weapon-0')).toBe(false);
    expect(isWeaponAvailable('weapon-1')).toBe(true);
  });

  it('should return false when picking up already picked weapon', async () => {
    loadArena(createMapWithWeapons(1));
    spawnWeapons();
    pickUpWeapon('weapon-0');
    expect(pickUpWeapon('weapon-0')).toBe(false);
  });

  it('should respawn weapons after timer expires', async () => {
    loadArena(createMapWithWeapons(2));
    spawnWeapons();
    pickUpWeapon('weapon-0');
    expect(isWeaponAvailable('weapon-0')).toBe(false);

    // Advance timer past 30 seconds
    updateRespawnTimers(30000);
    expect(isWeaponAvailable('weapon-0')).toBe(true);
  });

  it('should return respawn count from updateRespawnTimers', async () => {
    loadArena(createMapWithWeapons(3));
    spawnWeapons();
    pickUpWeapon('weapon-0');
    pickUpWeapon('weapon-1');

    const count = updateRespawnTimers(30000);
    expect(count).toBe(2);
  });
});
