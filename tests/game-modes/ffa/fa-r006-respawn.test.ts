// spec: FA-R006
import { describe, it, expect, beforeEach } from 'vitest';
import {
  respawnPlayer,
  updateRespawnTimers,
  getRespawnRemaining,
  isRespawnReady,
} from '../../../src/modes/ffa/respawn.ts';
import {
  startFFAMatch,
  resetFFAMatchState,
  eliminatePlayer,
  type FFASettings,
  type WorldPosition,
} from '../../../src/modes/ffa/start.ts';
import { endFFAMatch } from '../../../src/modes/ffa/end.ts';
import { isPlayerEliminated } from '../../../src/modes/ffa/eliminate.ts';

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

  it('isRespawnReady should be false while timer is running', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    eliminatePlayer('p1');

    expect(isRespawnReady('p1')).toBe(false);
  });

  it('isRespawnReady should be true when timer expired', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    eliminatePlayer('p1');
    // Manually set respawn timer to 0
    const state = getFFAMatchState()!;
    state.players.get('p1')!.respawnTimer = 0;

    expect(isRespawnReady('p1')).toBe(true);
  });

  it('respawnPlayer should return position and reset eliminated state when ready', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    eliminatePlayer('p1');
    const state = getFFAMatchState()!;
    state.players.get('p1')!.respawnTimer = 0;

    const pos = respawnPlayer('p1');
    expect(pos).not.toBeNull();
    expect(state.players.get('p1')!.eliminated).toBe(false);
  });

  it('respawnPlayer should return null when match not active', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    endFFAMatch();
    const pos = respawnPlayer('p1');
    expect(pos).toBeNull();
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

    eliminatePlayer('p1');
    eliminatePlayer('p2');

    // Set both timers to 0
    const state = getFFAMatchState()!;
    state.players.forEach(p => { p.respawnTimer = 0; });

    updateRespawnTimers();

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

    eliminatePlayer('p1');
    eliminatePlayer('p2');

    // Only p1's timer expired
    const state = getFFAMatchState()!;
    state.players.get('p1')!.respawnTimer = 0;

    updateRespawnTimers();

    expect(isPlayerEliminated('p1')).toBe(false);
    expect(isPlayerEliminated('p2')).toBe(true);
  });
});
