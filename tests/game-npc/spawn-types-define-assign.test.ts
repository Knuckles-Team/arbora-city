// GAME-NPC-SPAWN-TYPES-R001 / R002 — Spawn definition and assignment
import { describe, it, expect, afterEach } from 'vitest';
import {
  defineSpawnDefinition,
  getSpawnDefinition,
  addSpawnPoint,
  removeSpawnDefinition,
  clearAllSpawnDefinitions,
} from '../../src/npc/spawn-types/define';
import {
  assignSpawnType,
  getSpawnAssignment,
  removeAssignment,
  getAllSpawnAssignments,
  clearAllAssignments,
} from '../../src/npc/spawn-types/assign';

describe('GAME-NPC-SPAWN-TYPES-R001 — Spawn definition', () => {
  afterEach(() => {
    clearAllSpawnDefinitions();
    clearAllAssignments();
  });

  it('should define a spawn definition', () => {
    const def = defineSpawnDefinition('spawn-def-1', {
      maxSpawned: 5,
      spawnRadius: 10,
    });

    expect(def.maxSpawned).toBe(5);
    expect(def.spawnRadius).toBe(10);
    expect(def.points).toEqual([]);

    const fetched = getSpawnDefinition('spawn-def-1');
    expect(fetched).toBeDefined();
    expect(fetched!.maxSpawned).toBe(5);
    removeSpawnDefinition('spawn-def-1');
  });

  it('should throw on duplicate spawn definition', () => {
    defineSpawnDefinition('dup-def', { maxSpawned: 5, spawnRadius: 10 });
    expect(() => defineSpawnDefinition('dup-def', { maxSpawned: 5, spawnRadius: 10 })).toThrow('already exists');
  });

  it('should add spawn points to a definition', () => {
    const def = defineSpawnDefinition('def-points', { maxSpawned: 5, spawnRadius: 10 });
    addSpawnPoint('def-points', { id: 'p0', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false });
    addSpawnPoint('def-points', { id: 'p1', position: { x: 10, y: 10, z: 0 }, type: 'fixed', enabled: true, reserved: false });

    const fetched = getSpawnDefinition('def-points');
    expect(fetched!.points).toHaveLength(2);
  });

  it('should throw when adding point to non-existent definition', () => {
    expect(() => addSpawnPoint('nope', { id: 'p0', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false })).toThrow('not found');
  });

  it('should remove a spawn definition', () => {
    defineSpawnDefinition('rem-def', { maxSpawned: 5, spawnRadius: 10 });
    expect(removeSpawnDefinition('rem-def')).toBe(true);
    expect(getSpawnDefinition('rem-def')).toBeUndefined();
  });

  it('should return false removing non-existent definition', () => {
    expect(removeSpawnDefinition('ghost')).toBe(false);
  });
});

describe('GAME-NPC-SPAWN-TYPES-R002 — Spawn type assignment', () => {
  afterEach(() => {
    clearAllSpawnDefinitions();
    clearAllAssignments();
  });

  it('should assign a spawn type', () => {
    assignSpawnType(
      { id: 'pt-1', position: { x: 1.5, y: 2.5, z: 0 }, type: 'random', enabled: true, reserved: false },
      'guard'
    );

    const assigned = getSpawnAssignment('pt-1');
    expect(assigned!.spawnType).toBe('guard');
    expect(assigned!.tile).toEqual({ x: 2, y: 3 });
    expect(assigned!.respawns).toBe(true);
  });

  it('should throw for invalid spawn type', () => {
    expect(() => assignSpawnType(
      { id: 'pt-bad', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false },
      'invalid-type'
    )).toThrow('Invalid spawn type');
  });

  it('should remove an assignment', () => {
    assignSpawnType(
      { id: 'pt-rm', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false },
      'patrol'
    );
    removeAssignment('pt-rm');
    expect(getSpawnAssignment('pt-rm')).toBeUndefined();
  });

  it('should return false removing non-existent assignment', () => {
    expect(removeAssignment('ghost')).toBe(false);
  });

  it('should list all spawn assignments', () => {
    assignSpawnType({ id: 'pt-a', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false }, 'guard');
    assignSpawnType({ id: 'pt-b', position: { x: 0, y: 0, z: 0 }, type: 'random', enabled: true, reserved: false }, 'wanderer');
    const all = getAllSpawnAssignments();
    expect(all).toHaveLength(2);
  });
});
