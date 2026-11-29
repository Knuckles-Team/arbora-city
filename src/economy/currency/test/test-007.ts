// <SPEC-ID>-T1007
// GAME-ECONOMY-CURRENCY-T007
// Earn money. Money added.

import { describe, it, expect } from 'vitest';
import { createWallet } from '../create.js';
import { earnMoney } from '../earn.js';
import { queryBalance } from '../query.js';

describe('GAME-ECONOMY-CURRENCY-R007', () => {
  it('should add money from mission completion', () => {
    createWallet('player-060', 100);
    const wallet = earnMoney('player-060', 250, 'mission-complete');
    expect(wallet.balance).toBe(350);
  });

  it('should create wallet if none exists', () => {
    const wallet = earnMoney('player-061', 500, 'activity');
    expect(wallet.balance).toBe(500);
  });
});
