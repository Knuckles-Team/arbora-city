// spec: REWARDS-R006
import { describe, it, expect } from 'vitest';
import { buildSummary, formatSummary, hasCurrency } from '../../../src/economy/rewards/display.ts';
describe('REWARDS-R006', () => {
  it('exports buildSummary', () => {
    expect(typeof buildSummary).toBe('function');
  });
  it('exports formatSummary', () => {
    expect(typeof formatSummary).toBe('function');
  });
  it('exports hasCurrency', () => {
    expect(typeof hasCurrency).toBe('function');
  });
});
