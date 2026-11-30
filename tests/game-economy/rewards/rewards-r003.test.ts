// spec: REWARDS-R003
import { describe, it, expect } from 'vitest';
import { grantCurrencyReward, grantFixedCurrency } from '../../../src/economy/rewards/currency.ts';
describe('REWARDS-R003', () => {
  it('exports grantCurrencyReward', () => {
    expect(typeof grantCurrencyReward).toBe('function');
  });
  it('exports grantFixedCurrency', () => {
    expect(typeof grantFixedCurrency).toBe('function');
  });
});
