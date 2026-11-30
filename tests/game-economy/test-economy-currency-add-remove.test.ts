/**
 * @file test-economy-currency-add-remove-002
 * spec: GAME-ECONOMY-CURRENCY-R003, GAME-ECONOMY-CURRENCY-R004
 */
import { describe, it, expect } from 'vitest';
import { createWallet, getWallet } from '../../src/economy/currency/create';
import { addMoney } from '../../src/economy/currency/add';
import { removeMoney } from '../../src/economy/currency/remove';

describe('GAME-ECONOMY-CURRENCY-R003 — Add money', () => {
  it('should add money to a wallet', () => {
    createWallet('wallet_add_test');
    const wallet = addMoney('wallet_add_test', 100);
    expect(wallet.balance).toBe(100);
  });

  it('should add money to a newly created player wallet', () => {
    const wallet = addMoney('auto_player', 250);
    expect(wallet.balance).toBe(250);
  });

  it('should throw when adding negative amount', () => {
    createWallet('add_neg_test');
    expect(() => addMoney('add_neg_test', -50)).toThrow('Amount must be positive');
  });

  it('should throw when adding zero amount', () => {
    createWallet('add_zero_test');
    expect(() => addMoney('add_zero_test', 0)).toThrow('Amount must be positive');
  });

  it('should throw when adding would exceed maximum balance', () => {
    createWallet('add_max_test', 999_999);
    expect(() => addMoney('add_max_test', 2)).toThrow('Balance would exceed maximum');
  });

  it('should allow adding exactly up to maximum balance', () => {
    createWallet('add_exact_test', 999_999);
    const wallet = addMoney('add_exact_test', 1);
    expect(wallet.balance).toBe(1_000_000);
  });

  it('should update updatedAt timestamp', () => {
    createWallet('add_time_test');
    const wallet = addMoney('add_time_test', 100);
    expect(wallet.updatedAt).toBeTypeOf('number');
  });

  it('should support adding custom description', () => {
    createWallet('add_custom_test');
    const wallet = addMoney('add_custom_test', 50, 'Bonus reward');
    expect(wallet.balance).toBe(50);
  });
});

describe('GAME-ECONOMY-CURRENCY-R004 — Remove money', () => {
  it('should remove money from wallet', () => {
    createWallet('rm_test', 500);
    const wallet = removeMoney('rm_test', 200);
    expect(wallet.balance).toBe(300);
  });

  it('should throw when wallet does not exist', () => {
    expect(() => removeMoney('no_wallet', 100)).toThrow('No wallet found for player: no_wallet');
  });

  it('should throw when removing negative amount', () => {
    createWallet('rm_neg_test', 100);
    expect(() => removeMoney('rm_neg_test', -50)).toThrow('Amount must be positive');
  });

  it('should throw when removing zero amount', () => {
    createWallet('rm_zero_test', 100);
    expect(() => removeMoney('rm_zero_test', 0)).toThrow('Amount must be positive');
  });

  it('should throw when balance is insufficient', () => {
    createWallet('rm_insuf_test', 50);
    expect(() => removeMoney('rm_insuf_test', 100)).toThrow('Insufficient balance');
  });

  it('should allow removing exact balance', () => {
    createWallet('rm_exact_test', 200);
    const wallet = removeMoney('rm_exact_test', 200);
    expect(wallet.balance).toBe(0);
  });

  it('should update updatedAt timestamp', () => {
    createWallet('rm_time_test', 100);
    const wallet = removeMoney('rm_time_test', 50);
    expect(wallet.updatedAt).toBeTypeOf('number');
  });

  it('should support custom description', () => {
    createWallet('rm_custom_test', 100);
    const wallet = removeMoney('rm_custom_test', 30, 'Purchase');
    expect(wallet.balance).toBe(70);
  });

  it('should preserve wallet reference', () => {
    createWallet('rm_ref_test', 500);
    const wallet1 = removeMoney('rm_ref_test', 100);
    const wallet2 = getWallet('rm_ref_test');
    expect(wallet1).toBe(wallet2);
  });
});
