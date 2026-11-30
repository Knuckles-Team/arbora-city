// spec: WEALTH-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/economy/wealth/calc';
describe('WEALTH-R001', () => {
  it('exports function calculateNetWorth', () => {
    expect(typeof mod.calculateNetWorth).toBe('function');
  });
  it('function calculateNetWorth is exported', () => {
    expect(typeof mod.calculateNetWorth).toBe('function');
  });
  it('function formatNetWorth is exported', () => {
    expect(typeof mod.formatNetWorth).toBe('function');
  });
  it('function getWealthTier is exported', () => {
    expect(typeof mod.getWealthTier).toBe('function');
  });
});
