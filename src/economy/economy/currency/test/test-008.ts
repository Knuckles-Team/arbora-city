// <SPEC-ID>-T1008
// GAME-ECONOMY-CURRENCY-T008
// Query history. History displayed.

import { describe, it, expect } from 'vitest';
import { createWallet } from '../create.js';
import { getTransactionHistory, recordTransaction } from '../history.js';
import type { Transaction } from '../types.js';

describe('GAME-ECONOMY-CURRENCY-R008', () => {
  it('should record and retrieve transactions', () => {
    createWallet('player-070', 100);

    const tx: Transaction = {
      id: 'tx-001',
      playerId: 'player-070',
      type: 'credit',
      amount: 50,
      description: 'reward',
      timestamp: Date.now(),
    };
    recordTransaction(tx);

    const history = getTransactionHistory('player-070');
    expect(history.length).toBe(1);
    expect(history[0].amount).toBe(50);
  });

  it('should return empty array for unknown player', () => {
    const history = getTransactionHistory('player-999');
    expect(history).toEqual([]);
  });

  it('should limit results', () => {
    createWallet('player-071');
    for (let i = 0; i < 10; i++) {
      recordTransaction({
        id: `tx-${i}`,
        playerId: 'player-071',
        type: 'credit',
        amount: 10,
        description: 'test',
        timestamp: Date.now(),
      });
    }

    const history = getTransactionHistory('player-071', 3);
    expect(history.length).toBe(3);
  });
});
