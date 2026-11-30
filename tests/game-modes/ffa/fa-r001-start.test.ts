// spec: FA-R001
import { describe, it, expect, beforeEach } from 'vitest';
import {
  startFFAMatch,
  getFFAMatchState,
  resetFFAMatchState,
  isMatchActive,
  type FFASettings,
  type WorldPosition,
} from '../../../../src/modes/ffa/start';

const defaultSettings: FFASettings = {
  maxPlayers: 4,
  respawnDelayMs: 3000,
  matchDurationMs: 300_000,
  spawnCount: 4,
};

const defaultSpawnPoints: WorldPosition[] = [
  { x: 0, y: 0, z: 0 },
  { x: 10, y: 0, z: 0 },
  { x: 20, y: 0, z: 0 },
  { x: 30, y: 0, z: 0 },
];

describe('FA-R001 — Start FFA match', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should create an active FFA match with given players', () => {
    const state = startFFAMatch(
      defaultSettings,
      [
        { playerId: 'p1', playerName: 'Player1' },
        { playerId: 'p2', playerName: 'Player2' },
      ],
      defaultSpawnPoints,
    );

    expect(state).not.toBeNull();
    expect(state.mode).toBe('ffa');
    expect(state.status).toBe('active');
    expect(state.players.size).toBe(2);
    expect(state.startTime).toBeTypeOf('number');
  });

  it('should initialize each player with default stats', () => {
    startFFAMatch(
      defaultSettings,
      [{ playerId: 'p1', playerName: 'Alpha' }],
      defaultSpawnPoints,
    );

    const state = getFFAMatchState()!;
    const player = state.players.get('p1');
    expect(player).toBeDefined();
    expect(player!.kills).toBe(0);
    expect(player!.deaths).toBe(0);
    expect(player!.eliminated).toBe(false);
    expect(player!.respawnTimer).toBe(0);
  });

  it('should enforce maxPlayers cap', () => {
    const players = [
      { playerId: 'p1', playerName: 'One' },
      { playerId: 'p2', playerName: 'Two' },
      { playerId: 'p3', playerName: 'Three' },
      { playerId: 'p4', playerName: 'Four' },
      { playerId: 'p5', playerName: 'Five' },
    ];

    const state = startFFAMatch(
      { ...defaultSettings, maxPlayers: 3 },
      players,
      defaultSpawnPoints,
    );

    expect(state.players.size).toBe(3);
    expect(state.players.has('p1')).toBe(true);
    expect(state.players.has('p4')).toBe(false);
    expect(state.players.has('p5')).toBe(false);
  });

  it('should assign spawn index cyclically across spawn points', () => {
    startFFAMatch(
      defaultSettings,
      [
        { playerId: 'p1', playerName: 'One' },
        { playerId: 'p2', playerName: 'Two' },
        { playerId: 'p3', playerName: 'Three' },
        { playerId: 'p4', playerName: 'Four' },
        { playerId: 'p5', playerName: 'Five' },
      ],
      defaultSpawnPoints,
    );

    const state = getFFAMatchState()!;
    expect(state.players.get('p1')!.spawnIndex).toBe(0);
    expect(state.players.get('p2')!.spawnIndex).toBe(1);
    expect(state.players.get('p4')!.spawnIndex).toBe(3);
    expect(state.players.get('p5')!.spawnIndex).toBe(0); // wraps around
  });

  it('should throw when maxPlayers is less than 2', () => {
    expect(() =>
      startFFAMatch(
        { ...defaultSettings, maxPlayers: 1 },
        [{ playerId: 'p1', playerName: 'One' }],
        defaultSpawnPoints,
      ),
    ).toThrow('FFA requires at least 2 players');
  });

  it('should return the created state', () => {
    const result = startFFAMatch(
      defaultSettings,
      [{ playerId: 'p1', playerName: 'One' }],
      defaultSpawnPoints,
    );
    expect(result).toBe(getFFAMatchState());
  });

  it('should be active immediately after starting', () => {
    startFFAMatch(
      defaultSettings,
      [{ playerId: 'p1', playerName: 'One' }],
      defaultSpawnPoints,
    );
    expect(isMatchActive()).toBe(true);
  });

  it('should return false for isMatchActive when no match exists', () => {
    expect(isMatchActive()).toBe(false);
  });

  it('should return null from getFFAMatchState after reset', () => {
    startFFAMatch(
      defaultSettings,
      [{ playerId: 'p1', playerName: 'One' }],
      defaultSpawnPoints,
    );
    resetFFAMatchState();
    expect(getFFAMatchState()).toBeNull();
  });

  it('should return false for isMatchActive after reset', () => {
    startFFAMatch(
      defaultSettings,
      [{ playerId: 'p1', playerName: 'One' }],
      defaultSpawnPoints,
    );
    resetFFAMatchState();
    expect(isMatchActive()).toBe(false);
  });

  it('should allow starting a fresh match after reset', () => {
    startFFAMatch(
      defaultSettings,
      [{ playerId: 'p1', playerName: 'One' }],
      defaultSpawnPoints,
    );
    resetFFAMatchState();

    const state2 = startFFAMatch(
      defaultSettings,
      [{ playerId: 'p2', playerName: 'Two' }],
      defaultSpawnPoints,
    );
    expect(state2.players.size).toBe(1);
    expect(state2.players.has('p2')).toBe(true);
    expect(isMatchActive()).toBe(true);
  });
});
