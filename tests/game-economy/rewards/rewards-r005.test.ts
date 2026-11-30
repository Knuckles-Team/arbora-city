// spec: REWARDS-R005
import { describe, it, expect } from 'vitest';
import { grantXpReward, xpRemaining, xpProgress } from '../../../src/economy/rewards/xp.ts';
describe('REWARDS-R005', () => {
  it('exports grantXpReward', () => {
    expect(typeof grantXpReward).toBe('function');
  });
  it('exports xpRemaining', () => {
    expect(typeof xpRemaining).toBe('function');
  });
  it('exports xpProgress', () => {
    expect(typeof xpProgress).toBe('function');
  });
});
