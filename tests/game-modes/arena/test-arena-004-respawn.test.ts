// GAME-MODES-ARENA — Arena player respawn
// spec: GAME-MODES-ARENA-R004
import { describe, it, expect, beforeEach } from 'vitest';
import { respawnPlayer, getLastRespawnPosition, getRespawnCount, clearRespawnHistory } from '../../../src/modes/arena';
import { loadArena as loadArenaOrig, resetArena } from '../../../src/modes/arena/load';

async function loadArenaWithSpawns(count: number) {
  resetArena();
  return loadArenaOrig({
    id: 'respawn-arena',
    name: 'Respawn Map',
    spawnPoints: Array.from({ length: count }, (_, i) => ({
      id: `spawn-${i}`,
      position: { x: i * 10, y: 0, z: i * 10 },
    })),
    weaponPickups: [],
    bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 },
  });
}

describe('GAME-MODES-ARENA-R004 — Arena player respawn', () => {
  beforeEach(() => {
    clearRespawnHistory();
    resetArena();
  });

  it('should respawn a player and return position', async () => {
    await loadArenaWithSpawns(4);
    const pos = respawnPlayer('player-1');
    expect(pos).toBeDefined();
    expect(typeof pos.x).toBe('number');
  });

  it('should record respawn history', async () => {
    await loadArenaWithSpawns(4);
    respawnPlayer('player-1');
    respawnPlayer('player-1');

    const count = getRespawnCount('player-1');
    expect(count).toBe(2);
  });

  it('should return last respawn position', async () => {
    await loadArenaWithSpawns(4);
    respawnPlayer('player-1');
    const lastPos = getLastRespawnPosition('player-1');
    expect(lastPos).toBeDefined();
  });

  it('should return null for never-respawned player', async () => {
    await loadArenaWithSpawns(4);
    expect(getLastRespawnPosition('never-spawned')).toBeNull();
    expect(getRespawnCount('never-spawned')).toBe(0);
  });

  it('should clear respawn history', async () => {
    await loadArenaWithSpawns(4);
    respawnPlayer('player-1');
    respawnPlayer('player-1');
    expect(getRespawnCount('player-1')).toBe(2);

    clearRespawnHistory();
    expect(getRespawnCount('player-1')).toBe(0);
  });
});
