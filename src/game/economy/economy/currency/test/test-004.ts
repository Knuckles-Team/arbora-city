// <SPEC-ID>-T1004
// GAME-ECONOMY-CURRENCY-T004
// Remove money. Balance decreased.

import { describe, it, expect } from 'vitest';
import { createWallet } from '../create.js';
import { removeMoney, getWallet } from '../remove.js';
import { queryBalance } from '../query.js';

describe('GAME-ECONOMY-CURRENCY-R004', () => {
  it('should remove money from wallet', () => {
    createWallet('player-030', 200);
    const wallet = removeMoney('player-030', 75);
    expect(wallet.balance).toBe(125);
  });

  it('should reject zero amount', () => {
    createWallet('player-031', 100);
    expect(() => removeMoney('player-031', 0)).toThrow('positive');
  });

  it('should reject negative amount', () => {
    createWallet('player-032', 100);
    expect(() => removeMoney('player-032', -10)).toThrow('positive');
  });

  it('should reject insufficient balance', () => {
    createWallet('player-033', 50);
    expect(() => removeMoney('player-033', 100)).toThrow('Insufficient');
  });

  it('should throw for missing wallet', () => {
    expect(() => removeMoney('player-999', 10)).toThrow('No wallet found');
  });
});
