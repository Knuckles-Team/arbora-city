// <SPEC-ID>-T1006
// GAME-ECONOMY-CURRENCY-T006
// Spend money. Money deducted.

import { describe, it, expect } from 'vitest';
import { createWallet } from '../create.js';
import { spendMoney } from '../spend.js';
import { queryBalance } from '../query.js';

describe('GAME-ECONOMY-CURRENCY-R006', () => {
  it('should deduct money for a purchase', () => {
    createWallet('player-050', 500);
    const wallet = spendMoney('player-050', 150, 'weapon');
    expect(wallet.balance).toBe(350);
    expect(queryBalance('player-050')).toBe(350);
  });

  it('should reject insufficient balance', () => {
    createWallet('player-051', 50);
    expect(() => spendMoney('player-051', 100, 'item')).toThrow('Insufficient');
  });
});
