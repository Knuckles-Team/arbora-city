// <SPEC-ID>-T1003
// GAME-ECONOMY-CURRENCY-T003
// Add money. Balance increased.

import { describe, it, expect } from 'vitest';
import { createWallet } from '../create.js';
import { addMoney } from '../add.js';
import { queryBalance } from '../query.js';

describe('GAME-ECONOMY-CURRENCY-R003', () => {
  it('should add money to wallet', () => {
    createWallet('player-020', 100);
    const wallet = addMoney('player-020', 50, 'bonus');
    expect(wallet.balance).toBe(150);
  });

  it('should create wallet if none exists', () => {
    const wallet = addMoney('player-021', 75, 'reward');
    expect(wallet.balance).toBe(75);
  });

  it('should reject zero amount', () => {
    createWallet('player-022', 10);
    expect(() => addMoney('player-022', 0)).toThrow('positive');
  });

  it('should reject negative amount', () => {
    createWallet('player-023', 10);
    expect(() => addMoney('player-023', -5)).toThrow('positive');
  });

  it('should reject exceeding max balance', () => {
    createWallet('player-024', 999999);
    expect(() => addMoney('player-024', 2)).toThrow('maximum');
  });
});
