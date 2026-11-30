// spec: REWARDS-R004
import { describe, it, expect } from 'vitest';
import { grantItemReward, grantAnyReward } from '../../../src/economy/rewards/item.ts';
describe('REWARDS-R004', () => {
  it('exports grantItemReward', () => {
    expect(typeof grantItemReward).toBe('function');
  });
  it('exports grantAnyReward', () => {
    expect(typeof grantAnyReward).toBe('function');
  });
});
