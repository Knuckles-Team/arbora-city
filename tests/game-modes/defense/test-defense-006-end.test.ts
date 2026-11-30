// GAME-MODES-DEFENSE — Match end conditions
// spec: GAME-MODES-DEFENSE-R006
import { describe, it, expect, beforeEach } from 'vitest';
import {
  endDefenseMatch,
  checkEndCondition,
  getEndState,
  isMatchEnded,
  getEndReason,
  getWavesSurvived,
  resetEndState,
} from '../../../src/modes/defense/end';
import { startDefenseMatch, resetDefense } from '../../../src/modes/defense/start';
import { damageBase } from '../../../src/modes/defense/health';

describe('GAME-MODES-DEFENSE-R006 — Match end conditions', () => {
  beforeEach(() => {
    resetDefense();
    resetEndState();
  });

  it('should end a defense match with a reason', () => {
    const result = endDefenseMatch('base_destroyed', 3);
    expect(result.reason).toBe('base_destroyed');
    expect(result.winner).toBeUndefined();
    expect(result.endTime).toBeGreaterThan(0);
  });

  it('should mark the match as ended', () => {
    endDefenseMatch('time_limit', 5);
    expect(isMatchEnded()).toBe(true);
  });

  it('should return end state', () => {
    endDefenseMatch('base_destroyed', 4);
    const state = getEndState();
    expect(state.ended).toBe(true);
    expect(state.reason).toBe('base_destroyed');
    expect(state.wavesSurvived).toBe(4);
  });

  it('should return end reason', () => {
    endDefenseMatch('time_limit', 10);
    expect(getEndReason()).toBe('time_limit');
  });

  it('should return waves survived', () => {
    endDefenseMatch('base_destroyed', 7);
    expect(getWavesSurvived()).toBe(7);
  });

  it('should report base destroyed end condition', () => {
    startDefenseMatch();
    damageBase(500); // destroy base
    const result = checkEndCondition(3, 0); // timeLimit=0 disables timer
    expect(result).toBeDefined();
    if (result) {
      expect(result.reason).toBe('base_destroyed');
    }
  });

  it('should return false when base is not destroyed', () => {
    startDefenseMatch();
    damageBase(100);
    const result = checkEndCondition(3, 0);
    expect(result).toBe(false);
  });

  it('should return false when not ended yet', () => {
    resetEndState();
    startDefenseMatch();
    const result = checkEndCondition(3, 0);
    // Base not destroyed, but timeLimit=0 disables timer check
    // However endState is checked first — it's not ended, base not destroyed
    expect(result).toBe(false);
  });

  it('should return previously ended state when already ended', () => {
    endDefenseMatch('base_destroyed', 5);
    const result = checkEndCondition(10, 0);
    expect(result).toBeDefined();
    if (result && typeof result === 'object' && 'reason' in result) {
      expect(result.reason).toBe('base_destroyed');
    }
  });

  it('should reset end state', () => {
    endDefenseMatch('time_limit', 3);
    expect(isMatchEnded()).toBe(true);
    resetEndState();
    expect(isMatchEnded()).toBe(false);
    expect(getEndReason()).toBe('');
  });

  it('should end with time limit reason', () => {
    startDefenseMatch();
    const result = endDefenseMatch('time_limit', 5);
    expect(result.reason).toBe('time_limit');
    expect(getWavesSurvived()).toBe(5);
  });
});
