// spec: TRADE-R003
import { describe, it, expect } from 'vitest';
import { completeTrade, rollbackTrade } from '../../../src/items/trade/complete.ts';
describe('TRADE-R003', () => {
  it('exports completeTrade', () => {
    expect(typeof completeTrade).toBe('function');
  });
  it('exports rollbackTrade', () => {
    expect(typeof rollbackTrade).toBe('function');
  });
});
