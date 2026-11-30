// spec: FA-R007
import { describe, it, expect, beforeEach } from 'vitest';
import {
  endFFAMatch,
  shouldEndOnTimer,
  shouldEndOnElimination,
  type MatchEndResult,
} from '../../../../src/modes/ffa/end';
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

describe('FA-R007 — End FFA match', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should end the match and set status to ended', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const result = endFFAMatch('timer');
    const { getFFAMatchState } = require('../../../src/modes/ffa/start.ts');
    expect(getFFAMatchState()!.status).toBe('ended');
    expect(getFFAMatchState()!.endTime).toBeDefined();
  });

  it('should throw when there is no active match', () => {
    expect(() => endFFAMatch('timer')).toThrow('No active FFA match to end');
  });

  it('should return a MatchEndResult with winner null and empty rankings', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const result = endFFAMatch('timer');
    expect(result.winner).toBeNull();
    expect(result.winnerName).toBe('');
    expect(Array.isArray(result.rankings)).toBe(true);
    expect(result.reason).toBe('timer');
  });

  it('should set the winner when last man standing', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p2');

    const result = endFFAMatch('last-man-standing');
    expect(result.winner).toBe('p1');
    expect(result.winnerName).toBe('Alpha');
    expect(result.reason).toBe('last-man-standing');
  });

  it('should compute rankings sorted by kills descending then K/D', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
        { playerId: 'p3', playerName: 'Charlie' },
      ],
      spawnPoints,
    );

    const { recordKill } = require('../../../src/modes/ffa/kills.ts');
    recordKill('p1', 'p2');
    recordKill('p1', 'p3');
    recordKill('p2', 'p3');

    const result = endFFAMatch('timer');
    expect(result.rankings.length).toBe(3);
    expect(result.rankings[0].rank).toBe(1);
    expect(result.rankings[0].playerId).toBe('p1');
    expect(result.rankings[0].kills).toBe(2);
    expect(result.rankings[1].rank).toBe(2);
    expect(result.rankings[1].kills).toBe(1);
  });

  it('should store matchResult on the state', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const result = endFFAMatch('timer');
    const { getFFAMatchState } = require('../../../src/modes/ffa/start.ts');
    expect(getFFAMatchState()!.matchResult).toBe(result);
  });

  it('should not end match on timer when match is short and not elapsed', () => {
    startFFAMatch(
      { ...settings, matchDurationMs: 300_000 },
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    // Just started — should not be ready
    expect(shouldEndOnTimer()).toBe(false);
  });

  it('should end on timer when elapsed time exceeds match duration', () => {
    startFFAMatch(
      { ...settings, matchDurationMs: 0 },
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    expect(shouldEndOnTimer()).toBe(true);
  });

  it('should not end on timer when no match', () => {
    expect(shouldEndOnTimer()).toBe(false);
  });

  it('should not end on timer when match already ended', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    endFFAMatch('timer');
    expect(shouldEndOnTimer()).toBe(false);
  });

  it('shouldEndOnElimination should be true when only one player remains', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const { eliminatePlayer } = require('../../../src/modes/ffa/eliminate.ts');
    eliminatePlayer('p2');

    expect(shouldEndOnElimination()).toBe(true);
  });

  it('shouldEndOnElimination should be false when multiple players remain', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    expect(shouldEndOnElimination()).toBe(false);
  });

  it('shouldEndOnElimination should be false when no match', () => {
    expect(shouldEndOnElimination()).toBe(false);
  });

  it('shouldEndOnElimination should be false when all players eliminated', () => {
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

    // 0 remaining players, so shouldEndOnElimination is false (needs 1 remaining)
    expect(shouldEndOnElimination()).toBe(false);
  });
});
