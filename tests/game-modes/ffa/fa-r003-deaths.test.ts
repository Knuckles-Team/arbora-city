// spec: FA-R003
import { describe, it, expect, beforeEach } from 'vitest';
import {
  recordDeath,
  getPlayerDeaths,
  getDeathCountFromState,
  getTotalDeaths,
  getKDRatio,
} from '../../../../src/modes/ffa/deaths';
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

describe('FA-R003 — Track FFA deaths', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should increment player death count', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordDeath('p1');
    expect(getPlayerDeaths('p1')).toBe(1);
  });

  it('should accumulate deaths across multiple calls', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    recordDeath('p1');
    recordDeath('p1');
    recordDeath('p1');
    expect(getPlayerDeaths('p1')).toBe(3);
  });

  it('should return 0 for death count when no match exists', () => {
    expect(getPlayerDeaths('p1')).toBe(0);
  });

  it('should return 0 for unknown player death count', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'One' }],
      spawnPoints,
    );
    expect(getPlayerDeaths('unknown')).toBe(0);
  });

  it('should not record deaths when match is not active', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    const { endFFAMatch } = require('../../../src/modes/ffa/end.ts');
    endFFAMatch('timer');

    recordDeath('p1');
    expect(getPlayerDeaths('p1')).toBe(0);
  });

  it('getDeathCountFromState should read from a standalone state', () => {
    const state = {
      players: new Map([
        ['p1', { kills: 3, deaths: 7, eliminated: false, respawnTimer: 0, spawnIndex: 0, playerId: 'p1', playerName: 'One' }],
      ]),
    };

    expect(getDeathCountFromState(state, 'p1')).toBe(7);
    expect(getDeathCountFromState(state, 'nope')).toBe(0);
  });

  it('should return total deaths across all players', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordDeath('p1');
    recordDeath('p1');
    recordDeath('p2');
    expect(getTotalDeaths()).toBe(3);
  });

  it('should return 0 for total deaths when no match', () => {
    expect(getTotalDeaths()).toBe(0);
  });

  it('should return K/D ratio as kills divided by deaths', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    recordDeath('p2');
    recordDeath('p2');
    recordDeath('p2');
    const { recordKill } = require('../../../src/modes/ffa/kills.ts');
    recordKill('p1', 'p2');
    recordKill('p1', 'p2');

    expect(getKDRatio('p1')).toBeCloseTo(2 / 3);
  });

  it('should return 0 K/D when player has no deaths', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    expect(getKDRatio('p1')).toBe(0);
  });

  it('should return 0 K/D when no match exists', () => {
    expect(getKDRatio('p1')).toBe(0);
  });

  it('should return 0 K/D for unknown player', () => {
    startFFAMatch(
      settings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      spawnPoints,
    );

    expect(getKDRatio('unknown')).toBe(0);
  });
});
