/**
 * @file test-economy-currency-transfer-history-003
 * spec: GAME-ECONOMY-CURRENCY-R005, GAME-ECONOMY-CURRENCY-R006, GAME-ECONOMY-CURRENCY-R007, GAME-ECONOMY-CURRENCY-R008
 */
import { describe, it, expect } from 'vitest';
import { createWallet, getWallet } from '../../src/economy/currency/create';
import { transferMoney } from '../../src/economy/currency/transfer';
import { spendMoney } from '../../src/economy/currency/spend';
import { earnMoney } from '../../src/economy/currency/earn';
import { recordTransaction, getTransactionHistory, getRecentTransactions } from '../../src/economy/currency/history';
import type { Transaction } from '../../src/economy/currency/types';

describe('GAME-ECONOMY-CURRENCY-R005 — Transfer money', () => {
  it('should transfer money between players', () => {
    createWallet('trans_from', 1000);
    createWallet('trans_to', 0);
    const result = transferMoney('trans_from', 'trans_to', 200);
    expect(result.fromWallet.balance).toBe(800);
    expect(result.toWallet.balance).toBe(200);
    expect(result.amount).toBe(200);
  });

  it('should create destination wallet if it does not exist', () => {
    createWallet('trans_auto_create', 500);
    const result = transferMoney('trans_auto_create', 'new_player', 100);
    expect(result.fromWallet.balance).toBe(400);
    expect(result.toWallet.balance).toBe(100);
  });

  it('should throw when transferring to self', () => {
    createWallet('trans_self', 100);
    expect(() => transferMoney('trans_self', 'trans_self', 50)).toThrow('Cannot transfer to self');
  });

  it('should throw when transfer amount is negative', () => {
    createWallet('trans_neg', 100);
    createWallet('trans_neg_to', 0);
    expect(() => transferMoney('trans_neg', 'trans_neg_to', -50)).toThrow('Transfer amount must be positive');
  });

  it('should throw when transfer amount is zero', () => {
    createWallet('trans_zero', 100);
    createWallet('trans_zero_to', 0);
    expect(() => transferMoney('trans_zero', 'trans_zero_to', 0)).toThrow('Transfer amount must be positive');
  });

  it('should throw when source has insufficient balance', () => {
    createWallet('trans_insuf', 50);
    createWallet('trans_insuf_to', 0);
    expect(() => transferMoney('trans_insuf', 'trans_insuf_to', 100)).toThrow('Insufficient balance');
  });

  it('should throw when source has no wallet', () => {
    createWallet('trans_no_source_to', 0);
    expect(() => transferMoney('no_source', 'trans_no_source_to', 50)).toThrow('No wallet found for player: no_source');
  });

  it('should return correct TransferResult', () => {
    createWallet('trans_result_from', 1000);
    createWallet('trans_result_to', 0);
    const result = transferMoney('trans_result_from', 'trans_result_to', 500);
    expect(result).toHaveProperty('fromWallet');
    expect(result).toHaveProperty('toWallet');
    expect(result).toHaveProperty('amount');
  });
});

describe('GAME-ECONOMY-CURRENCY-R006 — Spend money', () => {
  it('should spend money from wallet', () => {
    createWallet('spend_test', 500);
    const wallet = spendMoney('spend_test', 150, 'Game item');
    expect(wallet.balance).toBe(350);
  });

  it('should throw on insufficient balance', () => {
    createWallet('spend_insuf', 50);
    expect(() => spendMoney('spend_insuf', 100, 'Too expensive')).toThrow('Insufficient balance');
  });

  it('should spend money and update balance', () => {
    createWallet('spend_desc_test', 500);
    spendMoney('spend_desc_test', 100, 'Weapon');
    const wallet = getWallet('spend_desc_test');
    expect(wallet?.balance).toBe(400);
  });

  it('should throw when no wallet exists', () => {
    expect(() => spendMoney('no_wallet', 100, 'Ghost')).toThrow('No wallet found for player: no_wallet');
  });
});

describe('GAME-ECONOMY-CURRENCY-R007 — Earn money', () => {
  it('should earn money for a player', () => {
    createWallet('earn_test', 0);
    const wallet = earnMoney('earn_test', 300, 'Mission complete');
    expect(wallet.balance).toBe(300);
  });

  it('should earn money and update balance', () => {
    createWallet('earn_desc_test', 0);
    earnMoney('earn_desc_test', 200, 'Quest reward');
    const wallet = getWallet('earn_desc_test');
    expect(wallet?.balance).toBe(200);
  });

  it('should create wallet if player has none', () => {
    const wallet = earnMoney('auto_earn', 500, 'Auto earned');
    expect(wallet.balance).toBe(500);
  });

  it('should throw on non-positive amount', () => {
    createWallet('earn_neg', 100);
    expect(() => earnMoney('earn_neg', 0, 'Zero')).toThrow('Amount must be positive');
  });
});

describe('GAME-ECONOMY-CURRENCY-R008 — Transaction history', () => {
  it('should record and retrieve transactions', () => {
    createWallet('tx_test');
    const tx: Transaction = {
      id: 'tx_001',
      playerId: 'tx_test',
      type: 'credit',
      amount: 500,
      description: 'Initial deposit',
      timestamp: Date.now(),
    };
    recordTransaction(tx);
    const history = getTransactionHistory('tx_test');
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('tx_001');
  });

  it('should return empty history for new player', () => {
    const history = getTransactionHistory('fresh_player');
    expect(history).toHaveLength(0);
  });

  it('should return only recent transactions with limit', () => {
    createWallet('recent_test');
    recordTransaction({ id: 't1', playerId: 'recent_test', type: 'credit', amount: 10, description: '1', timestamp: 1 });
    recordTransaction({ id: 't2', playerId: 'recent_test', type: 'credit', amount: 20, description: '2', timestamp: 2 });
    recordTransaction({ id: 't3', playerId: 'recent_test', type: 'credit', amount: 30, description: '3', timestamp: 3 });
    const recent = getRecentTransactions('recent_test', 2);
    expect(recent).toHaveLength(2);
    expect(recent[0].id).toBe('t2');
    expect(recent[1].id).toBe('t3');
  });

  it('should record transaction even if wallet does not exist', () => {
    recordTransaction({ id: 'auto_tx', playerId: 'auto_player', type: 'credit', amount: 100, description: 'Auto', timestamp: Date.now() });
    const history = getTransactionHistory('auto_player');
    expect(history).toHaveLength(1);
  });

  it('should record multiple transactions', () => {
    createWallet('multi_tx');
    recordTransaction({ id: 'mt1', playerId: 'multi_tx', type: 'credit', amount: 100, description: 'First', timestamp: 1 });
    recordTransaction({ id: 'mt2', playerId: 'multi_tx', type: 'debit', amount: 50, description: 'Second', timestamp: 2 });
    recordTransaction({ id: 'mt3', playerId: 'multi_tx', type: 'credit', amount: 25, description: 'Third', timestamp: 3 });
    const history = getTransactionHistory('multi_tx');
    expect(history).toHaveLength(3);
    expect(history[1].id).toBe('mt2');
  });
});
