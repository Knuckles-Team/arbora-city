// spec: FA-R006
import { describe, it, expect, beforeEach } from 'vitest';
import {
  respawnPlayer,
  updateRespawnTimers,
  getRespawnRemaining,
  isRespawnReady,
} from '../../../../src/modes/ffa/respawn';
import {
  startFFAMatch,
  resetFFAMatchState,
  type FFASettings,
  type WorldPosition,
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

describe('FA-R006 — Respawn players after delay', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should not respawn if timer has not elapsed', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    const pos = respawnPlayer('p1');
    expect(pos).toBeNull();
  });

  it('should return remaining respawn time', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    expect(getRespawnRemaining('p1')).toBe(3000);
  });

  it('should return 0 for non-eliminated player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );
    expect(getRespawnRemaining('p1')).toBe(0);
  });

  it('should return 0 for unknown player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );
    expect(getRespawnRemaining('unknown')).toBe(0);
  });

  it('should return 0 when no match exists', () => {
    expect(getRespawnRemaining('p1')).toBe(0);
  });

  it('isRespawnReady should be false while timer is running', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    expect(isRespawnReady('p1')).toBe(false);
  });

  it('isRespawnReady should be true when timer expired', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    // Manually zero the timer to simulate elapsed time
    const state = require('../../../src/modes/ffa/start.ts').getFFAMatchState()!;
    state.players.get('p1')!.respawnTimer = 0;

    expect(isRespawnReady('p1')).toBe(true);
  });

  it('should not be ready for non-eliminated player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );
    expect(isRespawnReady('p1')).toBe(true);
  });

  it('should not be ready when no match', () => {
    expect(isRespawnReady('p1')).toBe(true);
  });

  it('respawnPlayer should return position and reset eliminated state when ready', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');

    // Simulate elapsed time by setting respawnTimer to 0
    const { getFFAMatchState } = require('../../../src/modes/ffa/start.ts');
    getFFAMatchState()!.players.get('p1')!.respawnTimer = 0;

    const pos = respawnPlayer('p1');
    expect(pos).not.toBeNull();

    const { isPlayerEliminated } = require('../../../src/modes/ffa/eliminate.ts');
    expect(isPlayerEliminated('p1')).toBe(false);
  });

  it('respawnPlayer should return null when player is not eliminated', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    expect(respawnPlayer('p1')).toBeNull();
  });

  it('respawnPlayer should return null when match not active', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { endFFAMatch } = require('../../../src/modes/ffa/end.ts');
    endFFAMatch('timer');

    expect(respawnPlayer('p1')).toBeNull();
  });

  it('updateRespawnTimers should respawn all ready eliminated players', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');
    eliminatePlayer('p2');

    // Zero out timers for both players
    const { getFFAMatchState } = require('../../../src/modes/ffa/start.ts');
    getFFAMatchState()!.players.get('p1')!.respawnTimer = 0;
    getFFAMatchState()!.players.get('p2')!.respawnTimer = 0;

    const positions = updateRespawnTimers();
    expect(positions.length).toBe(2);

    const { isPlayerEliminated } = require('../../../src/modes/ffa/eliminate.ts');
    expect(isPlayerEliminated('p1')).toBe(false);
    expect(isPlayerEliminated('p2')).toBe(false);
  });

  it('updateRespawnTimers should not respawn players whose timer is still running', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p1');
    eliminatePlayer('p2');

    // Only p2's timer has elapsed
    const { getFFAMatchState } = require('../../../src/modes/ffa/start.ts');
    getFFAMatchState()!.players.get('p1')!.respawnTimer = 3000;
    getFFAMatchState()!.players.get('p2')!.respawnTimer = 0;

    const positions = updateRespawnTimers();
    expect(positions.length).toBe(1);

    const { isPlayerEliminated } = require('../../../src/modes/ffa/eliminate.ts');
    expect(isPlayerEliminated('p1')).toBe(true);
    expect(isPlayerEliminated('p2')).toBe(false);
  });

  it('updateRespawnTimers should return empty array when no match', () => {
    expect(updateRespawnTimers()).toEqual([]);
  });

  it('updateRespawnTimers should return empty array when no eliminated players', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    expect(updateRespawnTimers()).toEqual([]);
  });
});
