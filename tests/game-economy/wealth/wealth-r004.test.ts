// spec: WEALTH-R004
import { describe, it, expect } from 'vitest';
import { displayNetWorth, formatWealthReport } from '../../../src/economy/wealth/display.ts';
describe('WEALTH-R004', () => {
  it('exports displayNetWorth', () => {
    expect(typeof displayNetWorth).toBe('function');
  });
  it('exports formatWealthReport', () => {
    expect(typeof formatWealthReport).toBe('function');
  });
});
