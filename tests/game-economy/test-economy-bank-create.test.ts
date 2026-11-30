/**
 * @file test-economy-bank-create-001
 * spec: GAME-ECONOMY-BANK-R001
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { createAccount, getAccount, hasAccount, listAccounts, deleteAccount } from '../../src/economy/bank/create';

describe('GAME-ECONOMY-BANK-R001 — Bank account creation', () => {
  it('should create a new bank account', () => {
    const result = createAccount('bank_player_1');
    expect(result.success).toBe(true);
    expect(result.account).not.toBeNull();
    expect(result.account?.playerId).toBe('bank_player_1');
    expect(result.account?.balance).toBe(0);
    expect(result.account?.accountId).toBeDefined();
    expect(result.account?.isActive).toBe(true);
    expect(result.account?.createdAt).toBeTypeOf('number');
    expect(result.account?.updatedAt).toBeTypeOf('number');
  });

  it('should not allow duplicate accounts', () => {
    createAccount('dup_bank');
    const result = createAccount('dup_bank');
    expect(result.success).toBe(false);
    expect(result.error).toContain('already exists');
  });

  it('should return existing account on duplicate creation', () => {
    createAccount('dup_return');
    const result = createAccount('dup_return');
    expect(result.account?.accountId).toBeDefined();
  });

  it('getAccount should return created account', () => {
    createAccount('get_test');
    const account = getAccount('get_test');
    expect(account).toBeDefined();
    expect(account?.playerId).toBe('get_test');
    expect(account?.balance).toBe(0);
  });

  it('getAccount should return undefined for non-existent player', () => {
    const account = getAccount('no_account_player');
    expect(account).toBeUndefined();
  });

  it('hasAccount should return true for created account', () => {
    createAccount('has_test');
    expect(hasAccount('has_test')).toBe(true);
  });

  it('hasAccount should return false for non-existent player', () => {
    expect(hasAccount('ghost_bank')).toBe(false);
  });

  it('listAccounts should include created accounts', () => {
    createAccount('list_1');
    createAccount('list_2');
    const accounts = listAccounts();
    const ids = accounts.map(a => a.playerId);
    expect(ids).toContain('list_1');
    expect(ids).toContain('list_2');
  });

  it('listAccounts should include all accounts', () => {
    createAccount('l1');
    createAccount('l2');
    createAccount('l3');
    const accounts = listAccounts();
    expect(accounts.length).toBeGreaterThanOrEqual(3);
  });

  it('should return error on duplicate creation', () => {
    createAccount('error_test');
    const result = createAccount('error_test');
    expect(result.error).toBeDefined();
    expect(result.error).toContain('Bank account already exists');
  });

  it('deleteAccount should remove the account', () => {
    createAccount('del_test');
    const deleted = deleteAccount('del_test');
    expect(deleted).toBe(true);
    expect(hasAccount('del_test')).toBe(false);
  });

  it('deleteAccount should return false for non-existent account', () => {
    const deleted = deleteAccount('no_del');
    expect(deleted).toBe(false);
  });
});
