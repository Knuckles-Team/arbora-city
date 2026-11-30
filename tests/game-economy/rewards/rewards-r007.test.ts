// spec: REWARDS-R007
import { describe, it, expect } from 'vitest';
import { applyDailyBonus, resetDailyClaim, isAvailable } from '../../../src/economy/rewards/daily.ts';
describe('REWARDS-R007', () => {
  it('exports applyDailyBonus', () => {
    expect(typeof applyDailyBonus).toBe('function');
  });
  it('exports resetDailyClaim', () => {
    expect(typeof resetDailyClaim).toBe('function');
  });
  it('exports isAvailable', () => {
    expect(typeof isAvailable).toBe('function');
  });
});
