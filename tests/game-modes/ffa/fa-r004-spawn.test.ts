// spec: FA-R004
import { describe, it, expect, beforeEach } from 'vitest';
import {
  spawnPlayer,
  spawnAllPlayers,
  getPlayerSpawn,
  type WorldPosition,
} from '../../../../src/modes/ffa/spawn';
import {
  startFFAMatch,
  resetFFAMatchState,
  type FFASettings,
} from '../../../../src/modes/ffa/start';

const settings: FFASettings = {
  maxPlayers: 4,
  respawnDelayMs: 3000,
  matchDurationMs: 300_000,
  spawnCount: 4,
};

const spawnPoints: WorldPosition[] = [
  { x: 0, y: 0, z: 0 },
  { x: 10, y: 0, z: 0 },
  { x: 20, y: 0, z: 0 },
  { x: 30, y: 0, z: 0 },
];

describe('FA-R004 — Spawn player in FFA mode', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should return a position and mark player as not eliminated', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    const pos = spawnPlayer('p1');
    expect(pos).not.toBeNull();
    expect(typeof pos!.x).toBe('number');
    expect(typeof pos!.y).toBe('number');
    expect(typeof pos!.z).toBe('number');

    const { isPlayerEliminated } = require('../../../src/modes/ffa/eliminate.ts');
    expect(isPlayerEliminated('p1')).toBe(false);
  });

  it('should return the same position that was on a spawn point', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    const pos = spawnPlayer('p1');
    // Position should match one of the spawn points
    const matching = spawnPoints.find(
      (sp) => sp.x === pos!.x && sp.y === pos!.y && sp.z === pos!.z,
    );
    expect(matching).toBeDefined();
  });

  it('should return null when no spawn points exist', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      [],
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    expect(spawnPlayer('p1')).toBeNull();
  });

  it('should return null for unknown player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    expect(spawnPlayer('unknown')).toBeNull();
  });

  it('should return null when match is not active', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { endFFAMatch } = require('../../../src/modes/ffa/end.ts');
    endFFAMatch('timer');

    expect(spawnPlayer('p1')).toBeNull();
  });

  it('spawnAllPlayers should respawn all eliminated players', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
        { playerId: 'p3', playerName: 'Charlie' },
      ],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');
    eliminatePlayer('p2');

    const positions = spawnAllPlayers();
    expect(positions.length).toBe(2);
    // p3 should not have been respawned (not eliminated)
    const { isPlayerEliminated } = require('../../../src/modes/ffa/eliminate.ts');
    expect(isPlayerEliminated('p1')).toBe(false);
    expect(isPlayerEliminated('p2')).toBe(false);
  });

  it('spawnAllPlayers should return empty array when no players eliminated', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    expect(spawnAllPlayers()).toEqual([]);
  });

  it('getPlayerSpawn should return the player assigned spawn position', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const p1Spawn = getPlayerSpawn('p1');
    const p2Spawn = getPlayerSpawn('p2');

    expect(p1Spawn).not.toBeNull();
    expect(p2Spawn).not.toBeNull();
    expect(p1Spawn!.x).toBe(spawnPoints[0].x);
    expect(p2Spawn!.x).toBe(spawnPoints[1].x);
  });

  it('getPlayerSpawn should return null for unknown player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    expect(getPlayerSpawn('unknown')).toBeNull();
  });

  it('getPlayerSpawn should return null when no spawn points', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      [],
    );

    expect(getPlayerSpawn('p1')).toBeNull();
  });
});
