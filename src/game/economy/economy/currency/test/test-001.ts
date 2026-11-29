// <SPEC-ID>-T1001
// GAME-ECONOMY-CURRENCY-T001
// Create wallet. Wallet created with balance.

import { describe, it, expect } from 'vitest';
import { createWallet, getWallet } from './src/economy/currency/create.js';

describe('GAME-ECONOMY-CURRENCY-R001', () => {
  it('should create a wallet with initial balance', () => {
    const wallet = createWallet('player-001', 100);
    expect(wallet).toBeDefined();
    expect(wallet.playerId).toBe('player-001');
    expect(wallet.balance).toBe(100);
    expect(wallet.createdAt).toBeDefined();
  });

  it('should default to zero balance', () => {
    const wallet = createWallet('player-002');
    expect(wallet.balance).toBe(0);
  });

  it('should not create duplicate wallets', () => {
    createWallet('player-003');
    expect(() => createWallet('player-003')).toThrow('Wallet already exists');
  });

  it('should retrieve wallet by playerId', () => {
    createWallet('player-004', 50);
    const wallet = getWallet('player-004');
    expect(wallet).toBeDefined();
    expect(wallet!.balance).toBe(50);
  });

  it('should return undefined for unknown player', () => {
    const wallet = getWallet('unknown');
    expect(wallet).toBeUndefined();
  });
});
