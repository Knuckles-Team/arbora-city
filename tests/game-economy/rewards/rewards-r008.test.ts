// spec: REWARDS-R008
import { describe, it, expect } from 'vitest';
import { queueReward, claimReward, getPlayerRewards, cleanExpired } from '../../../src/economy/rewards/claim.ts';
describe('REWARDS-R008', () => {
  it('exports queueReward', () => {
    expect(typeof queueReward).toBe('function');
  });
  it('exports claimReward', () => {
    expect(typeof claimReward).toBe('function');
  });
  it('exports getPlayerRewards', () => {
    expect(typeof getPlayerRewards).toBe('function');
  });
  it('exports cleanExpired', () => {
    expect(typeof cleanExpired).toBe('function');
  });
});
