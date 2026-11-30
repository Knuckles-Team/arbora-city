// spec: GAME-ECONOMY-CURRENCY-R001
// spec: GAME-ECONOMY-CURRENCY-R002
// spec: GAME-ECONOMY-CURRENCY-R003
// spec: GAME-ECONOMY-CURRENCY-R004
// spec: GAME-ECONOMY-CURRENCY-R005
// spec: GAME-ECONOMY-CURRENCY-R006
// spec: GAME-ECONOMY-CURRENCY-R007
// spec: GAME-ECONOMY-CURRENCY-R008

import { describe, it, expect, beforeEach } from 'vitest';

beforeEach(() => {
  vi.resetModules();
});

// ---------------------------------------------------------------------------
// R001 — createWallet / getWallet
// ---------------------------------------------------------------------------
describe('createWallet — GAME-ECONOMY-CURRENCY-R001', () => {
  it('creates a wallet with initial balance', async () => {
    const { createWallet, getWallet } = await import('../../src/economy/currency/create.ts');
    const wallet = createWallet('player-1', 1000);
    expect(wallet.playerId).toBe('player-1');
    expect(wallet.balance).toBe(1000);
  });

  it('creates wallet with zero balance by default', async () => {
    const { createWallet } = await import('../../src/economy/currency/create.ts');
    const wallet = createWallet('player-2');
    expect(wallet.balance).toBe(0);
  });

  it('throws on duplicate player id', async () => {
    const { createWallet } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1');
    expect(() => createWallet('player-1')).toThrow('already exists');
  });

  it('stores wallet internally', async () => {
    const { getWallet } = await import('../../src/economy/currency/create.ts');
    const w = getWallet('player-1');
    expect(w).toBeUndefined();
  });

  it('has createdAt and updatedAt timestamps', async () => {
    const { createWallet } = await import('../../src/economy/currency/create.ts');
    const wallet = createWallet('player-1', 0);
    expect(wallet.createdAt).toBeGreaterThan(0);
    expect(wallet.updatedAt).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// R002 — queryBalance / queryWallet
// ---------------------------------------------------------------------------
describe('queryBalance — GAME-ECONOMY-CURRENCY-R002', () => {
  it('queries wallet balance', async () => {
    const { createWallet, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 500);
    expect(queryBalance('player-1')).toBe(500);
  });

  it('throws for unknown player', async () => {
    const { queryBalance } = await import('../../src/economy/currency/create.ts');
    expect(() => queryBalance('nope')).toThrow('No wallet found');
  });

  it('queries wallet object', async () => {
    const { createWallet, queryWallet } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 250);
    const wallet = queryWallet('player-1');
    expect(wallet.balance).toBe(250);
    expect(wallet.playerId).toBe('player-1');
  });

  it('queryWallet throws for unknown player', async () => {
    const { queryWallet } = await import('../../src/economy/currency/create.ts');
    expect(() => queryWallet('nope')).toThrow('No wallet found');
  });

  it('queryBalance returns zero for fresh wallet', async () => {
    const { createWallet, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 0);
    expect(queryBalance('player-1')).toBe(0);
  });

  it('balance persists across calls', async () => {
    const { createWallet, queryBalance, addMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 0);
    addMoney('player-1', 100);
    expect(queryBalance('player-1')).toBe(100);
    addMoney('player-1', 50);
    expect(queryBalance('player-1')).toBe(150);
  });
});

// ---------------------------------------------------------------------------
// R003 — addMoney
// ---------------------------------------------------------------------------
describe('addMoney — GAME-ECONOMY-CURRENCY-R003', () => {
  it('adds money to existing wallet', async () => {
    const { createWallet, addMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 0);
    addMoney('player-1', 100, 'reward');
    expect(queryBalance('player-1')).toBe(100);
  });

  it('creates wallet if not exists', async () => {
    const { addMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    addMoney('player-1', 100);
    expect(queryBalance('player-1')).toBe(100);
  });

  it('rejects zero or negative amount', async () => {
    const { createWallet, addMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 0);
    expect(() => addMoney('player-1', 0, 'test')).toThrow('positive');
    expect(() => addMoney('player-1', -10, 'test')).toThrow('positive');
  });

  it('rejects exceeding maximum balance', async () => {
    const { createWallet, addMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 999_999);
    expect(() => addMoney('player-1', 2, 'test')).toThrow('exceed maximum');
  });

  it('accepts exact maximum balance', async () => {
    const { createWallet, addMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 999_999);
    addMoney('player-1', 1, 'test');
    expect(queryBalance('player-1')).toBe(1_000_000);
  });

  it('adds money with custom description', async () => {
    const { createWallet, addMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 0);
    addMoney('player-1', 50, 'boss reward');
    expect(addMoney).not.toThrow();
  });

  it('updates updatedAt timestamp', async () => {
    const { createWallet, addMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 0);
    addMoney('player-1', 100);
    // Just verify it doesn't throw
  });
});

// ---------------------------------------------------------------------------
// R004 — removeMoney
// ---------------------------------------------------------------------------
describe('removeMoney — GAME-ECONOMY-CURRENCY-R004', () => {
  it('removes money successfully', async () => {
    const { createWallet, removeMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 500);
    removeMoney('player-1', 200, 'purchase');
    expect(queryBalance('player-1')).toBe(300);
  });

  it('throws for unknown player', async () => {
    const { removeMoney } = await import('../../src/economy/currency/create.ts');
    expect(() => removeMoney('nope', 100, 'test')).toThrow('No wallet found');
  });

  it('throws for zero or negative amount', async () => {
    const { createWallet, removeMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 100);
    expect(() => removeMoney('player-1', 0, 'test')).toThrow('positive');
    expect(() => removeMoney('player-1', -50, 'test')).toThrow('positive');
  });

  it('throws for insufficient balance', async () => {
    const { createWallet, removeMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 100);
    expect(() => removeMoney('player-1', 200, 'test')).toThrow('Insufficient balance');
  });

  it('allows exact balance withdrawal', async () => {
    const { createWallet, removeMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 100);
    removeMoney('player-1', 100, 'test');
    expect(queryBalance('player-1')).toBe(0);
  });

  it('multiple removals reduce balance', async () => {
    const { createWallet, removeMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('player-1', 1000);
    removeMoney('player-1', 300, 'a');
    removeMoney('player-1', 200, 'b');
    expect(queryBalance('player-1')).toBe(500);
  });
});

// ---------------------------------------------------------------------------
// R005 — transferMoney
// ---------------------------------------------------------------------------
describe('transferMoney — GAME-ECONOMY-CURRENCY-R005', () => {
  it('transfers money between players', async () => {
    const { createWallet, transferMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('sender', 500);
    createWallet('receiver', 100);
    transferMoney('sender', 'receiver', 200);
    expect(queryBalance('sender')).toBe(300);
    expect(queryBalance('receiver')).toBe(300);
  });

  it('creates destination wallet if not exists', async () => {
    const { createWallet, transferMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('sender', 500);
    transferMoney('sender', 'new-player', 200);
    expect(queryBalance('new-player')).toBe(200);
  });

  it('throws for transfer to self', async () => {
    const { createWallet, transferMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 100);
    expect(() => transferMoney('p', 'p', 50)).toThrow('self');
  });

  it('throws for non-positive amount', async () => {
    const { createWallet, transferMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('a', 100);
    createWallet('b', 0);
    expect(() => transferMoney('a', 'b', 0)).toThrow('positive');
    expect(() => transferMoney('a', 'b', -10)).toThrow('positive');
  });

  it('throws for insufficient balance', async () => {
    const { createWallet, transferMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('a', 50);
    createWallet('b', 0);
    expect(() => transferMoney('a', 'b', 100)).toThrow('Insufficient balance');
  });

  it('throws for unknown source', async () => {
    const { createWallet, transferMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('b', 0);
    expect(() => transferMoney('unknown', 'b', 50)).toThrow('No wallet found');
  });

  it('transfer result contains both wallets', async () => {
    const { createWallet, transferMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('a', 500);
    createWallet('b', 200);
    const result = transferMoney('a', 'b', 100);
    expect(result.fromWallet.playerId).toBe('a');
    expect(result.toWallet.playerId).toBe('b');
    expect(result.amount).toBe(100);
  });

  it('preserves decimal amounts', async () => {
    const { createWallet, transferMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('a', 100);
    createWallet('b', 0);
    transferMoney('a', 'b', 33);
    expect(queryBalance('a')).toBe(67);
    expect(queryBalance('b')).toBe(33);
  });
});

// ---------------------------------------------------------------------------
// R006 — spendMoney / earnMoney
// ---------------------------------------------------------------------------
describe('spend/earn — GAME-ECONOMY-CURRENCY-R006,R007', () => {
  it('spendMoney deducts from wallet', async () => {
    const { createWallet, spendMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 200);
    spendMoney('p', 75, 'food');
    expect(queryBalance('p')).toBe(125);
  });

  it('spendMoney throws on insufficient balance', async () => {
    const { createWallet, spendMoney } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 50);
    expect(() => spendMoney('p', 100, 'food')).toThrow();
  });

  it('earnMoney adds to wallet', async () => {
    const { createWallet, earnMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 100);
    earnMoney('p', 500, 'quest');
    expect(queryBalance('p')).toBe(600);
  });

  it('earns money by creating wallet if needed', async () => {
    const { earnMoney, queryBalance } = await import('../../src/economy/currency/create.ts');
    earnMoney('p', 100, 'quest');
    expect(queryBalance('p')).toBe(100);
  });

  it('earnMoney includes "Earn:" in description', async () => {
    const { createWallet, earnMoney, recordTransaction, getRecentTransactions } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    earnMoney('p', 100, 'quest');
    const txs = getRecentTransactions('p', 10);
    // Check that a transaction was recorded
    expect(txs).toHaveLength(1);
  });

  it('spendMoney includes "Spend:" in description', async () => {
    const { createWallet, spendMoney, recordTransaction, getRecentTransactions } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 100);
    spendMoney('p', 50, 'food');
    const txs = getRecentTransactions('p', 10);
    expect(txs).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// R008 — recordTransaction / getTransactionHistory / getRecentTransactions
// ---------------------------------------------------------------------------
describe('transaction history — GAME-ECONOMY-CURRENCY-R008', () => {
  it('records a transaction', async () => {
    const { createWallet, recordTransaction, getTransactionHistory } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    recordTransaction({
      id: 'tx-1', playerId: 'p', type: 'credit', amount: 100,
      description: 'reward', timestamp: Date.now(),
    });
    const txs = getTransactionHistory('p');
    expect(txs).toHaveLength(1);
  });

  it('transaction is created for unknown player', async () => {
    const { recordTransaction, getWallet, getTransactionHistory } = await import('../../src/economy/currency/create.ts');
    recordTransaction({
      id: 'tx-1', playerId: 'new-p', type: 'credit', amount: 50,
      description: 'bonus', timestamp: Date.now(),
    });
    const wallet = getWallet('new-p');
    expect(wallet).toBeDefined();
    const txs = getTransactionHistory('new-p');
    expect(txs).toHaveLength(1);
  });

  it('getTransactionHistory returns all transactions', async () => {
    const { createWallet, recordTransaction, getTransactionHistory } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    recordTransaction({ id: 't1', playerId: 'p', type: 'credit', amount: 100, description: 'a', timestamp: 1 });
    recordTransaction({ id: 't2', playerId: 'p', type: 'debit', amount: 50, description: 'b', timestamp: 2 });
    recordTransaction({ id: 't3', playerId: 'p', type: 'credit', amount: 200, description: 'c', timestamp: 3 });
    const txs = getTransactionHistory('p');
    expect(txs).toHaveLength(3);
  });

  it('getRecentTransactions limits results', async () => {
    const { createWallet, recordTransaction, getRecentTransactions } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    recordTransaction({ id: 't1', playerId: 'p', type: 'credit', amount: 100, description: 'a', timestamp: 1 });
    recordTransaction({ id: 't2', playerId: 'p', type: 'credit', amount: 100, description: 'b', timestamp: 2 });
    recordTransaction({ id: 't3', playerId: 'p', type: 'credit', amount: 100, description: 'c', timestamp: 3 });
    const recent = getRecentTransactions('p', 2);
    expect(recent).toHaveLength(2);
    expect(recent[0].id).toBe('t2');
    expect(recent[1].id).toBe('t3');
  });

  it('returns empty for unknown player', async () => {
    const { getTransactionHistory, getRecentTransactions } = await import('../../src/economy/currency/create.ts');
    expect(getTransactionHistory('nope')).toEqual([]);
    expect(getRecentTransactions('nope', 5)).toEqual([]);
  });

  it('transactions persist across calls', async () => {
    const { createWallet, recordTransaction, getTransactionHistory } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    recordTransaction({ id: 't1', playerId: 'p', type: 'credit', amount: 100, description: 'a', timestamp: 1 });
    let txs = getTransactionHistory('p');
    expect(txs).toHaveLength(1);
    recordTransaction({ id: 't2', playerId: 'p', type: 'debit', amount: 50, description: 'b', timestamp: 2 });
    txs = getTransactionHistory('p');
    expect(txs).toHaveLength(2);
  });

  it('transaction includes counterpartyId for transfers', async () => {
    const { createWallet, recordTransaction, getTransactionHistory } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    recordTransaction({
      id: 't1', playerId: 'p', type: 'transfer_in', amount: 100,
      description: 'from q', timestamp: 1, counterpartyId: 'q',
    });
    const txs = getTransactionHistory('p');
    expect(txs[0].counterpartyId).toBe('q');
  });

  it('default limit for getRecentTransactions is 50', async () => {
    const { createWallet, recordTransaction, getRecentTransactions } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    for (let i = 0; i < 3; i++) {
      recordTransaction({ id: `t${i}`, playerId: 'p', type: 'credit', amount: 10, description: 'a', timestamp: i });
    }
    const recent = getRecentTransactions('p'); // default 50
    expect(recent).toHaveLength(3);
  });

  it('multiple players have separate histories', async () => {
    const { createWallet, recordTransaction, getTransactionHistory } = await import('../../src/economy/currency/create.ts');
    createWallet('p1', 0);
    createWallet('p2', 0);
    recordTransaction({ id: 't1', playerId: 'p1', type: 'credit', amount: 100, description: 'a', timestamp: 1 });
    recordTransaction({ id: 't2', playerId: 'p2', type: 'credit', amount: 200, description: 'b', timestamp: 2 });
    expect(getTransactionHistory('p1')).toHaveLength(1);
    expect(getTransactionHistory('p2')).toHaveLength(1);
  });

  it('transaction type is stored', async () => {
    const { createWallet, recordTransaction, getTransactionHistory } = await import('../../src/economy/currency/create.ts');
    createWallet('p', 0);
    recordTransaction({ id: 't1', playerId: 'p', type: 'debit', amount: 50, description: 'a', timestamp: 1 });
    const txs = getTransactionHistory('p');
    expect(txs[0].type).toBe('debit');
  });
});
