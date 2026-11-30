// GAME-MODES-ARENA — Arena player spawning
// spec: GAME-MODES-ARENA-R002
import { describe, it, expect } from 'vitest';
import { spawnPlayer, spawnPlayers, getRandomSpawnPoint, loadArena, resetArena } from '../../../src/modes/arena';

describe('GAME-MODES-ARENA-R002 — Arena player spawning', () => {
  it('should spawn a player at a random spawn point', () => {
    resetArena();
    loadArena({
      id: 'spawn-map',
      name: 'Spawn Test Map',
      spawnPoints: [
        { id: 'spawn-0', position: { x: 0, y: 0, z: 0 } },
        { id: 'spawn-1', position: { x: 10, y: 0, z: 10 } },
        { id: 'spawn-2', position: { x: 20, y: 0, z: 20 } },
        { id: 'spawn-3', position: { x: 30, y: 0, z: 30 } },
      ],
      weaponPickups: [],
      bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 },
    });

    const pos = spawnPlayer('player-1');
    expect(pos).toBeDefined();
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
    expect(pos).toHaveProperty('z');
  });

  it('should throw when no spawn points are available', () => {
    resetArena();
    loadArena({
      id: 'empty', name: 'Empty', spawnPoints: [], weaponPickups: [],
      bounds: { minX: 0, maxX: 10, minZ: 0, maxZ: 10 },
    });

    expect(() => spawnPlayer('player-1')).toThrow('No spawn points available');
  });

  it('should spawn at a specific index when provided', () => {
    resetArena();
    loadArena({
      id: 'spawn-map',
      name: 'Spawn Test Map',
      spawnPoints: [
        { id: 'spawn-0', position: { x: 0, y: 0, z: 0 } },
        { id: 'spawn-1', position: { x: 10, y: 0, z: 10 } },
        { id: 'spawn-2', position: { x: 20, y: 0, z: 20 } },
        { id: 'spawn-3', position: { x: 30, y: 0, z: 30 } },
      ],
      weaponPickups: [],
      bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 },
    });

    const pos = spawnPlayer('player-1', 0);
    expect(pos.x).toBe(0);
    expect(pos.z).toBe(0);

    const pos2 = spawnPlayer('player-1', 2);
    expect(pos2.x).toBe(20);
    expect(pos2.z).toBe(20);
  });

  it('should spawn multiple players distributed across points', () => {
    resetArena();
    loadArena({
      id: 'spawn-map',
      name: 'Spawn Test Map',
      spawnPoints: [
        { id: 'spawn-0', position: { x: 0, y: 0, z: 0 } },
        { id: 'spawn-1', position: { x: 10, y: 0, z: 10 } },
        { id: 'spawn-2', position: { x: 20, y: 0, z: 20 } },
      ],
      weaponPickups: [],
      bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 },
    });

    const positions = spawnPlayers(['p1', 'p2', 'p3', 'p4']);
    expect(positions.has('p1')).toBe(true);
    expect(positions.has('p2')).toBe(true);
    expect(positions.has('p3')).toBe(true);
    expect(positions.has('p4')).toBe(true);
    expect(positions.size).toBe(4);
  });

  it('should return null for random spawn when no points available', () => {
    resetArena();
    loadArena({
      id: 'empty', name: 'Empty', spawnPoints: [], weaponPickups: [],
      bounds: { minX: 0, maxX: 10, minZ: 0, maxZ: 10 },
    });

    expect(getRandomSpawnPoint()).toBeNull();
  });

  it('should return a valid random spawn point', () => {
    resetArena();
    loadArena({
      id: 'spawn-map',
      name: 'Spawn Test Map',
      spawnPoints: [
        { id: 'spawn-0', position: { x: 0, y: 0, z: 0 } },
        { id: 'spawn-1', position: { x: 10, y: 0, z: 10 } },
        { id: 'spawn-2', position: { x: 20, y: 0, z: 20 } },
        { id: 'spawn-3', position: { x: 30, y: 0, z: 30 } },
        { id: 'spawn-4', position: { x: 40, y: 0, z: 40 } },
      ],
      weaponPickups: [],
      bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 },
    });

    const pos = getRandomSpawnPoint();
    expect(pos).toBeDefined();
    expect(typeof pos!.x).toBe('number');
  });
});
