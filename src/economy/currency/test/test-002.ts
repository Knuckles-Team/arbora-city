// <SPEC-ID>-T1002
// GAME-ECONOMY-CURRENCY-T002
// Query balance. Balance returned.

import { describe, it, expect } from 'vitest';
import { createWallet } from '../create.js';
import { queryBalance } from '../query.js';

describe('GAME-ECONOMY-CURRENCY-R002', () => {
  it('should return wallet balance', () => {
    createWallet('player-010', 250);
    const balance = queryBalance('player-010');
    expect(balance).toBe(250);
  });

  it('should return 0 for new wallet', () => {
    createWallet('player-011');
    expect(queryBalance('player-011')).toBe(0);
  });

  it('should throw for missing wallet', () => {
    expect(() => queryBalance('player-999')).toThrow('No wallet found');
  });
});
