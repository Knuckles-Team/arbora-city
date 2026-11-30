// spec: FA-R002
import { describe, it, expect, beforeEach } from 'vitest';
import {
  recordKill,
  getPlayerKills,
  getTotalKills,
  getKillCountFromState,
  getKillLeaderboard,
} from '../../../../src/modes/ffa/kills';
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

describe('FA-R002 — Track FFA kills', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should increment killer kill count on recordKill', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordKill('p1', 'p2');
    expect(getPlayerKills('p1')).toBe(1);
  });

  it('should increment kill count across multiple kills', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordKill('p1', 'p2');
    recordKill('p1', 'p2');
    recordKill('p1', 'p2');
    expect(getPlayerKills('p1')).toBe(3);
  });

  it('should increment victim death count when recorded as a kill', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordKill('p1', 'p2');
    const { getPlayerDeaths } = require('../../../src/modes/ffa/deaths.ts');
    expect(getPlayerDeaths('p2')).toBe(1);
  });

  it('should mark victim as eliminated on kill', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordKill('p1', 'p2');
    const { isPlayerEliminated } = require('../../../src/modes/ffa/eliminate.ts');
    expect(isPlayerEliminated('p2')).toBe(true);
  });

  it('should return 0 for kill count when no match exists', () => {
    expect(getPlayerKills('p1')).toBe(0);
  });

  it('should return 0 for kill count of unknown player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'One' }],
      spawnPoints,
    );
    expect(getPlayerKills('unknown')).toBe(0);
  });

  it('should return total kills across all players', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordKill('p1', 'p2');
    recordKill('p1', 'p2');
    recordKill('p2', 'p1');
    expect(getTotalKills()).toBe(3);
  });

  it('should return 0 for total kills when no match exists', () => {
    expect(getTotalKills()).toBe(0);
  });

  it('getKillCountFromState should read from a standalone state object', () => {
    const state = {
      players: new Map([
        ['p1', { kills: 5, deaths: 0, eliminated: false, respawnTimer: 0, spawnIndex: 0, playerId: 'p1', playerName: 'One' }],
      ]),
    };

    expect(getKillCountFromState(state, 'p1')).toBe(5);
    expect(getKillCountFromState(state, 'nope')).toBe(0);
  });

  it('should return leaderboard sorted by kills descending', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
        { playerId: 'p3', playerName: 'Charlie' },
      ],
      spawnPoints,
    );

    recordKill('p1', 'p2');
    recordKill('p1', 'p3');
    recordKill('p2', 'p3');

    const lb = getKillLeaderboard();
    expect(lb.length).toBe(3);
    expect(lb[0].playerId).toBe('p1');
    expect(lb[0].kills).toBe(2);
    expect(lb[1].kills).toBe(1);
    expect(lb[2].kills).toBe(0);
  });

  it('should return empty leaderboard when no match', () => {
    expect(getKillLeaderboard()).toEqual([]);
  });

  it('should not count kills when match is not active', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    const { endFFAMatch } = require('../../../src/modes/ffa/end.ts');
    endFFAMatch('timer');

    recordKill('p1', 'p2');
    expect(getPlayerKills('p1')).toBe(0);
  });
});
