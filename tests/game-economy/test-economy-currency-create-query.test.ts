/**
 * @file test-economy-currency-create-query-001
 * spec: GAME-ECONOMY-CURRENCY-R001
 */
import { describe, it, expect } from 'vitest';
import { createWallet, getWallet } from '../../src/economy/currency/create';

describe('GAME-ECONOMY-CURRENCY-R001 — Wallet creation', () => {
  it('should create a wallet with zero initial balance', () => {
    const wallet = createWallet('player_1');
    expect(wallet.playerId).toBe('player_1');
    expect(wallet.balance).toBe(0);
    expect(wallet.createdAt).toBeTypeOf('number');
    expect(wallet.updatedAt).toBeTypeOf('number');
    expect(wallet.createdAt).toBe(wallet.updatedAt);
  });

  it('should create a wallet with an initial balance', () => {
    const wallet = createWallet('player_2', 500);
    expect(wallet.balance).toBe(500);
  });

  it('should return undefined for a non-existent player', () => {
    const wallet = getWallet('nonexistent_player');
    expect(wallet).toBeUndefined();
  });

  it('should create distinct wallets for different player IDs', () => {
    const a = createWallet('alice');
    const b = createWallet('bob');
    expect(a.playerId).not.toBe(b.playerId);
    expect(getWallet('alice')).toBe(a);
    expect(getWallet('bob')).toBe(b);
  });

  it('should throw when creating a duplicate wallet', () => {
    createWallet('player_x', 100);
    expect(() => createWallet('player_x')).toThrow('Wallet already exists for player: player_x');
  });

  it('getWallet should return the same object reference', () => {
    const w1 = createWallet('dup_test');
    const w2 = getWallet('dup_test');
    expect(w2).toBe(w1);
  });

  it('should not return a wallet for an uncreated player', () => {
    const wallet = getWallet('ghost_player_999');
    expect(wallet).toBeUndefined();
  });
});
