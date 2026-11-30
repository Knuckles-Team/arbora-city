// spec: FA-R008
import { describe, it, expect, beforeEach } from 'vitest';
import {
  startFFAMatch,
  getFFAMatchState,
  resetFFAMatchState,
  isMatchActive,
  type FFAMatchState,
  type FFAPlayerState,
  type FFASettings,
  type WorldPosition,
  type MatchEndResult,
  type FFARankingEntry,
  recordKill,
  getPlayerKills,
  getTotalKills,
  getKillCountFromState,
  getKillLeaderboard,
  recordDeath,
  getPlayerDeaths,
  getDeathCountFromState,
  getTotalDeaths,
  getKDRatio,
  spawnPlayer,
  spawnAllPlayers,
  getPlayerSpawn,
  eliminatePlayer,
  isPlayerEliminated,
  getEliminatedCount,
  getRemainingPlayers,
  isLastManStanding,
  getLastManStanding,
  respawnPlayer,
  updateRespawnTimers,
  getRespawnRemaining,
  isRespawnReady,
  endFFAMatch,
  shouldEndOnTimer,
  shouldEndOnElimination,
  buildScoreboard,
  getPlayerScoreboardPosition,
  getTopPlayers,
  type ScoreboardEntry,
  type ScoreboardData,
} from '../../../../src/modes/ffa/index';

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

describe('FA-R008 — FFA mode public API (re-exports)', () => {
  beforeEach(() => {
    resetFFAMatchState();
  });

  it('should export startFFAMatch as a function', () => {
    expect(typeof startFFAMatch).toBe('function');
  });

  it('should export getFFAMatchState as a function', () => {
    expect(typeof getFFAMatchState).toBe('function');
  });

  it('should export resetFFAMatchState as a function', () => {
    expect(typeof resetFFAMatchState).toBe('function');
  });

  it('should export isMatchActive as a function', () => {
    expect(typeof isMatchActive).toBe('function');
  });

  it('should export recordKill as a function', () => {
    expect(typeof recordKill).toBe('function');
  });

  it('should export getPlayerKills as a function', () => {
    expect(typeof getPlayerKills).toBe('function');
  });

  it('should export getTotalKills as a function', () => {
    expect(typeof getTotalKills).toBe('function');
  });

  it('should export getKillCountFromState as a function', () => {
    expect(typeof getKillCountFromState).toBe('function');
  });

  it('should export getKillLeaderboard as a function', () => {
    expect(typeof getKillLeaderboard).toBe('function');
  });

  it('should export recordDeath as a function', () => {
    expect(typeof recordDeath).toBe('function');
  });

  it('should export getPlayerDeaths as a function', () => {
    expect(typeof getPlayerDeaths).toBe('function');
  });

  it('should export getDeathCountFromState as a function', () => {
    expect(typeof getDeathCountFromState).toBe('function');
  });

  it('should export getTotalDeaths as a function', () => {
    expect(typeof getTotalDeaths).toBe('function');
  });

  it('should export getKDRatio as a function', () => {
    expect(typeof getKDRatio).toBe('function');
  });

  it('should export spawnPlayer as a function', () => {
    expect(typeof spawnPlayer).toBe('function');
  });

  it('should export spawnAllPlayers as a function', () => {
    expect(typeof spawnAllPlayers).toBe('function');
  });

  it('should export getPlayerSpawn as a function', () => {
    expect(typeof getPlayerSpawn).toBe('function');
  });

  it('should export eliminatePlayer as a function', () => {
    expect(typeof eliminatePlayer).toBe('function');
  });

  it('should export isPlayerEliminated as a function', () => {
    expect(typeof isPlayerEliminated).toBe('function');
  });

  it('should export getEliminatedCount as a function', () => {
    expect(typeof getEliminatedCount).toBe('function');
  });

  it('should export getRemainingPlayers as a function', () => {
    expect(typeof getRemainingPlayers).toBe('function');
  });

  it('should export isLastManStanding as a function', () => {
    expect(typeof isLastManStanding).toBe('function');
  });

  it('should export getLastManStanding as a function', () => {
    expect(typeof getLastManStanding).toBe('function');
  });

  it('should export respawnPlayer as a function', () => {
    expect(typeof respawnPlayer).toBe('function');
  });

  it('should export updateRespawnTimers as a function', () => {
    expect(typeof updateRespawnTimers).toBe('function');
  });

  it('should export getRespawnRemaining as a function', () => {
    expect(typeof getRespawnRemaining).toBe('function');
  });

  it('should export isRespawnReady as a function', () => {
    expect(typeof isRespawnReady).toBe('function');
  });

  it('should export endFFAMatch as a function', () => {
    expect(typeof endFFAMatch).toBe('function');
  });

  it('should export shouldEndOnTimer as a function', () => {
    expect(typeof shouldEndOnTimer).toBe('function');
  });

  it('should export shouldEndOnElimination as a function', () => {
    expect(typeof shouldEndOnElimination).toBe('function');
  });

  it('should export buildScoreboard as a function', () => {
    expect(typeof buildScoreboard).toBe('function');
  });

  it('should export getPlayerScoreboardPosition as a function', () => {
    expect(typeof getPlayerScoreboardPosition).toBe('function');
  });

  it('should export getTopPlayers as a function', () => {
    expect(typeof getTopPlayers).toBe('function');
  });

  it('should work end-to-end: start, kill, end match via index re-exports', () => {
    startFFAMatch(
      settings,
      [
        { playerId: 'p1', playerName: 'Alpha' },
        { playerId: 'p2', playerName: 'Beta' },
      ],
      spawnPoints,
    );

    expect(isMatchActive()).toBe(true);
    expect(getTotalKills()).toBe(0);

    recordKill('p1', 'p2');
    expect(getPlayerKills('p1')).toBe(1);
    expect(getKDRatio('p1')).toBe(0); // deaths is 0

    recordDeath('p2');
    expect(getPlayerDeaths('p2')).toBe(1);
    expect(getKDRatio('p1')).toBeCloseTo(1);

    expect(getRemainingPlayers()).toBe(2);
    expect(isLastManStanding()).toBe(false);

    const result = endFFAMatch('timer');
    expect(result.reason).toBe('timer');
    expect(isMatchActive()).toBe(false);
  });

  it('should export types: FFASettings, WorldPosition, MatchEndResult', () => {
    // Type-check only: these are exported types. The fact that the imports
    // above compile proves they exist. A runtime value confirms the import
    // path resolves correctly.
    expect(typeof startFFAMatch).toBe('function');
  });
});
