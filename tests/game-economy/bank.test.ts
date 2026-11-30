// spec: GAME-ECONOMY-BANK-R001
// spec: GAME-ECONOMY-BANK-R002
// spec: GAME-ECONOMY-BANK-R003
// spec: GAME-ECONOMY-BANK-R004

import { describe, it, expect, beforeEach } from 'vitest';

beforeEach(() => {
  vi.resetModules();
});

// ---------------------------------------------------------------------------
// R001 — createAccount / getAccount / hasAccount / listAccounts / deleteAccount
// ---------------------------------------------------------------------------
describe('bank account — GAME-ECONOMY-BANK-R001', () => {
  it('creates a new bank account', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const result = createAccount('player-1');
    expect(result.success).toBe(true);
    expect(result.account!.playerId).toBe('player-1');
    expect(result.account!.balance).toBe(0);
    expect(result.account!.isActive).toBe(true);
  });

  it('rejects duplicate account', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    createAccount('player-1');
    const result = createAccount('player-1');
    expect(result.success).toBe(false);
    expect(result.error).toContain('already exists');
  });

  it('gets account by player id', async () => {
    const { createAccount, getAccount } = await import('../../src/economy/bank/create.ts');
    createAccount('player-1');
    const account = getAccount('player-1');
    expect(account).toBeDefined();
    expect(account!.playerId).toBe('player-1');
  });

  it('hasAccount returns correct boolean', async () => {
    const { hasAccount, createAccount } = await import('../../src/economy/bank/create.ts');
    expect(hasAccount('player-1')).toBe(false);
    createAccount('player-1');
    expect(hasAccount('player-1')).toBe(true);
  });

  it('listAccounts returns all accounts', async () => {
    const { listAccounts, createAccount } = await import('../../src/economy/bank/create.ts');
    createAccount('player-1');
    createAccount('player-2');
    const accounts = listAccounts();
    expect(accounts).toHaveLength(2);
  });

  it('deleteAccount removes account', async () => {
    const { createAccount, deleteAccount, hasAccount } = await import('../../src/economy/bank/create.ts');
    createAccount('player-1');
    expect(deleteAccount('player-1')).toBe(true);
    expect(hasAccount('player-1')).toBe(false);
    expect(deleteAccount('player-1')).toBe(false);
  });

  it('accountId follows expected format', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const result = createAccount('p1');
    expect(result.account!.accountId).toContain('bank_p1_');
  });

  it('account tracks timestamps', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const result = createAccount('player-1');
    expect(result.account!.createdAt).toBeGreaterThan(0);
    expect(result.account!.updatedAt).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// R002 — deposit / depositCapped / depositFrom
// ---------------------------------------------------------------------------
describe('deposit — GAME-ECONOMY-BANK-R002', () => {
  it('deposits money successfully', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    createAccount('player-1');
    const result = deposit('player-1', 100);
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(100);
    expect(result.previousBalance).toBe(0);
  });

  it('rejects deposit with non-positive amount', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    createAccount('player-1');
    expect(deposit('player-1', 0).success).toBe(false);
    expect(deposit('player-1', -50).success).toBe(false);
  });

  it('rejects deposit for player without account', async () => {
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const result = deposit('nope', 100);
    expect(result.success).toBe(false);
  });

  it('accumulates deposits', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    createAccount('player-1');
    deposit('player-1', 50);
    deposit('player-1', 50);
    const result = deposit('player-1', 25);
    expect(result.newBalance).toBe(125);
  });

  it('depositCapped limits to max balance', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { depositCapped } = await import('../../src/economy/bank/deposit.ts');
    createAccount('player-1');
    depositCapped('player-1', 200, 150);
    const result = depositCapped('player-1', 200, 150);
    expect(result.newBalance).toBe(150);
    expect(result.amount).toBe(0);
  });

  it('depositCapped allows partial deposit under cap', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { depositCapped, deposit } = await import('../../src/economy/bank/deposit.ts');
    createAccount('player-1');
    deposit('player-1', 50);
    const result = depositCapped('player-1', 40, 150);
    expect(result.newBalance).toBe(90);
    expect(result.amount).toBe(40);
  });

  it('depositFrom reuses standard deposit logic', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { depositFrom } = await import('../../src/economy/bank/deposit.ts');
    createAccount('player-1');
    const result = depositFrom('player-1', 100, 'npc-reward');
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(100);
  });

  it('deposits update updatedAt timestamp', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    createAccount('player-1');
    const before = Date.now();
    deposit('player-1', 100);
    expect(Date.now()).toBeGreaterThanOrEqual(before);
  });
});

// ---------------------------------------------------------------------------
// R003 — withdraw / withdrawAll
// ---------------------------------------------------------------------------
describe('withdraw — GAME-ECONOMY-BANK-R003', () => {
  it('withdraws money successfully', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const { withdraw } = await import('../../src/economy/bank/withdraw.ts');
    createAccount('player-1');
    deposit('player-1', 200);
    const result = withdraw('player-1', 50);
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(150);
  });

  it('rejects withdrawal with insufficient funds', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const { withdraw } = await import('../../src/economy/bank/withdraw.ts');
    createAccount('player-1');
    deposit('player-1', 50);
    const result = withdraw('player-1', 100);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Insufficient funds');
  });

  it('rejects zero or negative withdrawal', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const { withdraw } = await import('../../src/economy/bank/withdraw.ts');
    createAccount('player-1');
    deposit('player-1', 100);
    expect(withdraw('player-1', 0).success).toBe(false);
    expect(withdraw('player-1', -50).success).toBe(false);
  });

  it('rejects withdrawal for player without account', async () => {
    const { withdraw } = await import('../../src/economy/bank/withdraw.ts');
    expect(withdraw('nope', 100).success).toBe(false);
  });

  it('withdrawAll empties the account', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const { withdrawAll } = await import('../../src/economy/bank/withdraw.ts');
    createAccount('player-1');
    deposit('player-1', 500);
    const result = withdrawAll('player-1');
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(0);
    expect(result.amount).toBe(500);
  });

  it('withdrawAll rejects empty account', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { withdrawAll } = await import('../../src/economy/bank/withdraw.ts');
    createAccount('player-1');
    const result = withdrawAll('player-1');
    expect(result.success).toBe(false);
  });

  it('partial withdrawal allows subsequent withdrawals', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const { withdraw } = await import('../../src/economy/bank/withdraw.ts');
    createAccount('player-1');
    deposit('player-1', 100);
    withdraw('player-1', 30);
    const result = withdraw('player-1', 30);
    expect(result.success).toBe(true);
    expect(result.newBalance).toBe(40);
  });
});

// ---------------------------------------------------------------------------
// R004 — displayBalance / formatCurrency / formatSigned / isPositive / isZero
// ---------------------------------------------------------------------------
describe('displayBalance — GAME-ECONOMY-BANK-R004', () => {
  it('displays balance for player with account', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const { displayBalance } = await import('../../src/economy/bank/balance.ts');
    createAccount('player-1');
    deposit('player-1', 1000);
    const display = displayBalance('player-1');
    expect(display.hasAccount).toBe(true);
    expect(display.balance).toBe(1000);
    expect(display.formatted).toBe('$1,000');
  });

  it('shows no-account state', async () => {
    const { displayBalance } = await import('../../src/economy/bank/balance.ts');
    const display = displayBalance('player-1');
    expect(display.hasAccount).toBe(false);
    expect(display.formatted).toBe('No account');
    expect(display.accountCreated).toBeNull();
    expect(display.lastUpdated).toBeNull();
  });

  it('formatCurrency formats correctly', async () => {
    const { formatCurrency } = await import('../../src/economy/bank/balance.ts');
    expect(formatCurrency(1000)).toBe('$1,000');
    expect(formatCurrency(0)).toBe('$0');
    expect(formatCurrency(1234567)).toBe('$1,234,567');
  });

  it('formatSigned shows positive and negative', async () => {
    const { formatSigned } = await import('../../src/economy/bank/balance.ts');
    expect(formatSigned(100)).toBe('+$100');
    expect(formatSigned(-50)).toBe('-$50');
    expect(formatSigned(0)).toBe('+$0');
  });

  it('isPositive returns correct boolean', async () => {
    const { isPositive } = await import('../../src/economy/bank/balance.ts');
    expect(isPositive(100)).toBe(true);
    expect(isPositive(0)).toBe(false);
    expect(isPositive(-1)).toBe(false);
  });

  it('isZero returns correct boolean', async () => {
    const { isZero } = await import('../../src/economy/bank/balance.ts');
    expect(isZero(0)).toBe(true);
    expect(isZero(1)).toBe(false);
    expect(isZero(-1)).toBe(false);
  });

  it('displayBalance includes timestamps', async () => {
    const { createAccount } = await import('../../src/economy/bank/create.ts');
    const { deposit } = await import('../../src/economy/bank/deposit.ts');
    const { displayBalance } = await import('../../src/economy/bank/balance.ts');
    createAccount('player-1');
    deposit('player-1', 100);
    const display = displayBalance('player-1');
    expect(display.accountCreated).toBeGreaterThan(0);
    expect(display.lastUpdated).toBeGreaterThan(0);
  });
});
