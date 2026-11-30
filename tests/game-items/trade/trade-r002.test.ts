// spec: TRADE-R002
import { describe, it, expect } from 'vitest';
import { confirmTrade, bothConfirmed, eitherConfirmed } from '../../../src/items/trade/confirm.ts';
describe('TRADE-R002', () => {
  it('exports confirmTrade', () => {
    expect(typeof confirmTrade).toBe('function');
  });
  it('exports bothConfirmed', () => {
    expect(typeof bothConfirmed).toBe('function');
  });
  it('exports eitherConfirmed', () => {
    expect(typeof eitherConfirmed).toBe('function');
  });
});
