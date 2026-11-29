// <SPEC-ID>-T1005
// GAME-ECONOMY-CURRENCY-T005
// Transfer money. Money transferred.

import { describe, it, expect } from 'vitest';
import { createWallet } from '../create.js';
import { transferMoney } from '../transfer.js';
import { queryBalance } from '../query.js';

describe('GAME-ECONOMY-CURRENCY-R005', () => {
  it('should transfer money between wallets', () => {
    createWallet('player-040', 500);
    createWallet('player-041', 0);

    const result = transferMoney('player-040', 'player-041', 200);
    expect(result.amount).toBe(200);
    expect(queryBalance('player-040')).toBe(300);
    expect(queryBalance('player-041')).toBe(200);
  });

  it('should create destination wallet if needed', () => {
    createWallet('player-042', 100);
    const result = transferMoney('player-042', 'player-043', 30);
    expect(queryBalance('player-043')).toBe(30);
  });

  it('should reject self transfer', () => {
    createWallet('player-044', 100);
    expect(() => transferMoney('player-044', 'player-044', 10)).toThrow('self');
  });

  it('should reject zero amount', () => {
    createWallet('player-045', 100);
    createWallet('player-046', 0);
    expect(() => transferMoney('player-045', 'player-046', 0)).toThrow('positive');
  });

  it('should reject insufficient balance', () => {
    createWallet('player-047', 50);
    createWallet('player-048', 0);
    expect(() => transferMoney('player-047', 'player-048', 100)).toThrow('Insufficient');
  });
});
