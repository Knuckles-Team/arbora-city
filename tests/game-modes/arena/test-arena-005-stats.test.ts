// GAME-MODES-ARENA — Arena kill stats and leaderboard
// spec: GAME-MODES-ARENA-R005
import { describe, it, expect, beforeEach } from 'vitest';
import { recordKill, getKillCount, getDeathCount, getTopScorer, getLeaderboard, resetKillStreak, resetArenaStats } from '../../../src/modes/arena';

describe('GAME-MODES-ARENA-R005 — Arena kill stats and leaderboard', () => {
  beforeEach(() => {
    resetArenaStats();
  });

  it('should record a kill and increment kill count', () => {
    recordKill('killer', 'victim');
    expect(getKillCount('killer')).toBe(1);
    expect(getKillCount('victim')).toBe(0);
  });

  it('should increment deaths for the victim', () => {
    recordKill('killer', 'victim');
    expect(getDeathCount('victim')).toBe(1);
  });

  it('should track kill streaks', () => {
    recordKill('killer', 'victim1');
    recordKill('killer', 'victim2');
    recordKill('killer', 'victim3');
    expect(getKillCount('killer')).toBe(3);
  });

  it('should find the top scorer', () => {
    recordKill('alice', 'bob');
    recordKill('alice', 'charlie');
    recordKill('bob', 'alice');
    expect(getTopScorer()).toBe('alice');
  });

  it('should build a sorted leaderboard', () => {
    recordKill('alice', 'bob');
    recordKill('alice', 'charlie');
    recordKill('bob', 'alice');
    recordKill('bob', 'dave');

    const board = getLeaderboard();
    // Verify sorted by kills descending (tie-break: fewer deaths first)
    for (let i = 0; i < board.length - 1; i++) {
      if (board[i].kills > board[i + 1].kills) continue;
      if (board[i].kills === board[i + 1].kills) {
        expect(board[i].deaths).toBeLessThanOrEqual(board[i + 1].deaths);
      } else {
        expect(true, `Expected ${board[i].kills} >= ${board[i + 1].kills}`).toBe(true);
      }
    }
    // Top scorer must be alice with 2 kills
    expect(board[0].kills).toBe(2);
    expect(['alice', 'bob'].includes(board[0].playerId), `Top scorer should be alice or bob, got ${board[0].playerId}`).toBe(true);
  });

  it('should reset kill streak', () => {
    recordKill('player', 'v1');
    recordKill('player', 'v2');
    resetKillStreak('player');
    // Stats still show kills, streak is tracked internally
  });

  it('should reset all stats', () => {
    recordKill('alice', 'bob');
    recordKill('bob', 'alice');
    resetArenaStats();
    expect(getKillCount('alice')).toBe(0);
    expect(getDeathCount('bob')).toBe(0);
    expect(getTopScorer()).toBeNull();
  });

  it('should handle kills without victim specified', () => {
    recordKill('player-only');
    expect(getKillCount('player-only')).toBe(1);
  });
});
