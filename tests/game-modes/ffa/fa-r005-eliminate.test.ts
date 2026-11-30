// spec: FA-R005
import { describe, it, expect, beforeEach } from 'vitest';
import {
  eliminatePlayer,
  isPlayerEliminated,
  getEliminatedCount,
  getRemainingPlayers,
  isLastManStanding,
  getLastManStanding,
} from '../../../../src/modes/ffa/eliminate';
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

describe('FA-R005 — Eliminate players in FFA mode', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should mark a player as eliminated', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    eliminatePlayer('p1');
    expect(isPlayerEliminated('p1')).toBe(true);
  });

  it('should set respawnTimer on elimination', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    eliminatePlayer('p1');
    const { getRespawnRemaining } = require('../../../src/modes/ffa/respawn.ts');
    expect(getRespawnRemaining('p1')).toBe(3000);
  });

  it('isPlayerEliminated should return false for non-eliminated player', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    eliminatePlayer('p1');
    expect(isPlayerEliminated('p2')).toBe(false);
  });

  it('isPlayerEliminated should return false for unknown player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );
    expect(isPlayerEliminated('unknown')).toBe(false);
  });

  it('isPlayerEliminated should return false when no match', () => {
    expect(isPlayerEliminated('p1')).toBe(false);
  });

  it('getEliminatedCount should count eliminated players', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
        { playerId: 'p3', playerName: 'Charlie' },
      ],
      spawnPoints,
    );

    eliminatePlayer('p1');
    eliminatePlayer('p2');
    expect(getEliminatedCount()).toBe(2);
  });

  it('getEliminatedCount should return 0 when no players eliminated', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );
    expect(getEliminatedCount()).toBe(0);
  });

  it('getEliminatedCount should return 0 when no match', () => {
    expect(getEliminatedCount()).toBe(0);
  });

  it('getRemainingPlayers should count non-eliminated players', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
        { playerId: 'p3', playerName: 'Charlie' },
      ],
      spawnPoints,
    );

    eliminatePlayer('p1');
    eliminatePlayer('p2');
    expect(getRemainingPlayers()).toBe(1);
  });

  it('getRemainingPlayers should return total players when none eliminated', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );
    expect(getRemainingPlayers()).toBe(2);
  });

  it('getRemainingPlayers should return 0 when no match', () => {
    expect(getRemainingPlayers()).toBe(0);
  });

  it('isLastManStanding should be true when one player remains', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    eliminatePlayer('p2');
    expect(isLastManStanding()).toBe(true);
  });

  it('isLastManStanding should be false when more than one player remains', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );
    expect(isLastManStanding()).toBe(false);
  });

  it('isLastManStanding should be false when no players remain', () => {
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
    expect(isLastManStanding()).toBe(false);
  });

  it('getLastManStanding should return the surviving player ID', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    eliminatePlayer('p2');
    expect(getLastManStanding()).toBe('p1');
  });

  it('getLastManStanding should return null when no match', () => {
    expect(getLastManStanding()).toBeNull();
  });

  it('getLastManStanding should return null when all eliminated', () => {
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
    expect(getLastManStanding()).toBeNull();
  });

  it('should not eliminate when match is not active', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { endFFAMatch } = require('../../../src/modes/ffa/end.ts');
    endFFAMatch('timer');

    eliminatePlayer('p1');
    expect(isPlayerEliminated('p1')).toBe(false);
  });
});
