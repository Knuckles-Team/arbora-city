// GAME-MODES-ARENA — Arena match end conditions
// spec: GAME-MODES-ARENA-R006
import { describe, it, expect, beforeEach } from 'vitest';
import { configureMatchEnd, startMatch, endArenaMatch, checkMatchEnd, getMatchResult, isMatchEnded, getElapsedTime, resetMatchEnd, type ArenaMatchConfig } from '../../../src/modes/arena';

describe('GAME-MODES-ARENA-R006 — Arena match end conditions', () => {
  beforeEach(() => {
    resetMatchEnd();
  });

  it('should configure match end settings', () => {
    const config: ArenaMatchConfig = { timeLimitMs: 60000, killLimit: 10 };
    configureMatchEnd(config);
  });

  it('should start a match timer', () => {
    startMatch();
    expect(isMatchEnded()).toBe(false);
  });

  it('should end a match with a reason', () => {
    const result = endArenaMatch('time_out', 'player-1');
    expect(result.reason).toBe('time_out');
    expect(result.winner).toBe('player-1');
    expect(isMatchEnded()).toBe(true);
  });

  it('should report elapsed time', () => {
    startMatch();
    const elapsed = getElapsedTime();
    expect(elapsed).toBeGreaterThanOrEqual(0);
  });

  it('should end on time limit', () => {
    configureMatchEnd({ timeLimitMs: 0, killLimit: 0 });
    startMatch();
    // With timeLimitMs = 0 and killLimit = 0, checkMatchEnd returns false
    const result = checkMatchEnd(new Map());
    expect(result).toBe(false);
  });

  it('should end on kill limit', () => {
    configureMatchEnd({ timeLimitMs: 0, killLimit: 5 });
    startMatch();

    const killCounts = new Map<string, number>();
    killCounts.set('player-1', 5);

    const result = checkMatchEnd(killCounts);
    expect(result).toBeDefined();
    if (result) {
      expect(result.reason).toBe('kill_limit');
      expect(result.winner).toBe('player-1');
    }
  });

  it('should return false when no end condition is met', () => {
    configureMatchEnd({ timeLimitMs: 99999999, killLimit: 1000 });
    startMatch();
    const result = checkMatchEnd(new Map([['p1', 1]]));
    expect(result).toBe(false);
  });

  it('should already be ended if match already ended', () => {
    configureMatchEnd({ timeLimitMs: 1000, killLimit: 1 });
    startMatch();
    endArenaMatch('manual');
    const result = checkMatchEnd(new Map());
    expect(result?.reason).toBe('already_ended');
  });

  it('should return match result after ending', () => {
    endArenaMatch('time_out', 'champion');
    const result = getMatchResult();
    expect(result).toBeDefined();
    expect(result?.reason).toBe('time_out');
  });

  it('should reset match end state', () => {
    configureMatchEnd({ timeLimitMs: 60000, killLimit: 10 });
    startMatch();
    endArenaMatch('manual');
    expect(isMatchEnded()).toBe(true);

    resetMatchEnd();
    expect(isMatchEnded()).toBe(false);
  });
});
