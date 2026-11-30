/**
 * @file test-economy-bank-deposit-withdraw-002
 * spec: GAME-ECONOMY-BANK-R002, GAME-ECONOMY-BANK-R003, GAME-ECONOMY-BANK-R004
 */
import { describe, it, expect } from 'vitest';
import { createAccount } from '../../src/economy/bank/create';
import { deposit, depositCapped, depositFrom } from '../../src/economy/bank/deposit';
import { withdraw, withdrawAll } from '../../src/economy/bank/withdraw';
import { displayBalance, formatCurrency, formatSigned, isPositive, isZero } from '../../src/economy/bank/balance';

describe('GAME-ECONOMY-BANK-R002 — Deposit', () => {
  it('should deposit money into a bank account', () => {
    createAccount('dep_test');
    const result = deposit('dep_test', 500);
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(500);
    expect(result.previousBalance).toBe(0);
    expect(result.amount).toBe(500);
  });

  it('should fail deposit when no account exists', () => {
    const result = deposit('no_account', 100);
    expect(result.success).toBe(false);
    expect(result.error).toContain('No bank account');
  });

  it('should fail deposit with zero amount', () => {
    createAccount('dep_zero');
    const result = deposit('dep_zero', 0);
    expect(result.success).toBe(false);
    expect(result.error).toContain('greater than 0');
  });

  it('should fail deposit with negative amount', () => {
    createAccount('dep_neg');
    const result = deposit('dep_neg', -100);
    expect(result.success).toBe(false);
  });

  it('should accumulate deposits', () => {
    createAccount('dep_accum');
    deposit('dep_accum', 100);
    deposit('dep_accum', 200);
    deposit('dep_accum', 300);
    const result = deposit('dep_accum', 50);
    expect(result.newBalance).toBe(650);
  });

  it('depositCapped should cap at max balance', () => {
    createAccount('cap_test');
    const result = depositCapped('cap_test', 500, 400);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(400);
    expect(result.newBalance).toBe(400);
  });

  it('depositCapped should allow partial if under cap', () => {
    createAccount('cap_partial');
    deposit('cap_partial', 100);
    const result = depositCapped('cap_partial', 100, 250);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(100);
    expect(result.newBalance).toBe(200);
  });

  it('depositFrom should deposit from external source', () => {
    createAccount('dep_from');
    const result = depositFrom('dep_from', 300, 'npc_reward');
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(300);
  });
});

describe('GAME-ECONOMY-BANK-R003 — Withdraw', () => {
  it('should withdraw money from bank', () => {
    createAccount('wd_test');
    deposit('wd_test', 500);
    const result = withdraw('wd_test', 200);
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(300);
    expect(result.previousBalance).toBe(500);
  });

  it('should fail withdraw when no account exists', () => {
    const result = withdraw('no_wd', 100);
    expect(result.success).toBe(false);
  });

  it('should fail withdraw with zero amount', () => {
    createAccount('wd_zero');
    deposit('wd_zero', 100);
    const result = withdraw('wd_zero', 0);
    expect(result.success).toBe(false);
  });

  it('should fail withdraw with negative amount', () => {
    createAccount('wd_neg');
    deposit('wd_neg', 100);
    const result = withdraw('wd_neg', -50);
    expect(result.success).toBe(false);
  });

  it('should fail withdraw with insufficient funds', () => {
    createAccount('wd_insuf');
    deposit('wd_insuf', 50);
    const result = withdraw('wd_insuf', 100);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Insufficient funds');
  });

  it('should allow exact balance withdrawal', () => {
    createAccount('wd_exact');
    deposit('wd_exact', 200);
    const result = withdraw('wd_exact', 200);
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(0);
  });

  it('withdrawAll should withdraw entire balance', () => {
    createAccount('wd_all');
    deposit('wd_all', 750);
    const result = withdrawAll('wd_all');
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(0);
    expect(result.amount).toBe(750);
  });

  it('withdrawAll should fail when no funds', () => {
    createAccount('wd_all_empty');
    const result = withdrawAll('wd_all_empty');
    expect(result.success).toBe(false);
    expect(result.error).toContain('No funds');
  });

  it('withdrawAll should fail when no account', () => {
    const result = withdrawAll('no_wd_all');
    expect(result.success).toBe(false);
  });
});

describe('GAME-ECONOMY-BANK-R004 — Display balance', () => {
  it('should display balance for account holder', () => {
    createAccount('disp_test');
    deposit('disp_test', 1500);
    const display = displayBalance('disp_test');
    expect(display.hasAccount).toBe(true);
    expect(display.balance).toBe(1500);
    expect(display.playerId).toBe('disp_test');
    expect(display.accountCreated).toBeTypeOf('number');
    expect(display.lastUpdated).toBeTypeOf('number');
  });

  it('should display no-account state', () => {
    const display = displayBalance('no_disp');
    expect(display.hasAccount).toBe(false);
    expect(display.balance).toBe(0);
    expect(display.formatted).toBe('No account');
  });

  it('formatCurrency should format with dollar and commas', () => {
    expect(formatCurrency(1000)).toBe('$1,000');
    expect(formatCurrency(1234567)).toBe('$1,234,567');
    expect(formatCurrency(0)).toBe('$0');
  });

  it('formatSigned should show positive and negative', () => {
    expect(formatSigned(100)).toBe('+$100');
    expect(formatSigned(-50)).toBe('-$50');
    expect(formatSigned(0)).toBe('+$0');
  });

  it('isPositive should detect positive balances', () => {
    expect(isPositive(100)).toBe(true);
    expect(isPositive(0)).toBe(false);
    expect(isPositive(-50)).toBe(false);
  });

  it('isZero should detect zero', () => {
    expect(isZero(0)).toBe(true);
    expect(isZero(1)).toBe(false);
    expect(isZero(-1)).toBe(false);
  });
});
