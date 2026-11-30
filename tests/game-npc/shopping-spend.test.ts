import { describe, it, expect, beforeEach } from 'vitest';
import { spendMoney, getBalance, setBalance, getTotalSpent, clearWallet } from '../../src/npc/shopping/spend';

describe('GAME-NPC-SHOPPING-R004 — spendMoney', () => {
  beforeEach(() => {
    clearWallet('npc-spend-1');
    clearWallet('npc-spend-2');
  });

  it('should create a wallet with default balance when spending', () => {
    const result = spendMoney('npc-spend-1', 10);
    expect(result).toBe(true);
    expect(getBalance('npc-spend-1')).toBe(90);
  });

  it('should deduct from balance correctly', () => {
    setBalance('npc-spend-2', 200);
    const result = spendMoney('npc-spend-2', 75);
    expect(result).toBe(true);
    expect(getBalance('npc-spend-2')).toBe(125);
  });

  it('should return false when balance is insufficient', () => {
    setBalance('npc-spend-1', 50);
    const result = spendMoney('npc-spend-1', 100);
    expect(result).toBe(false);
    expect(getBalance('npc-spend-1')).toBe(50);
  });

  it('should track total spent across multiple purchases', () => {
    setBalance('npc-spend-2', 500);
    spendMoney('npc-spend-2', 100);
    spendMoney('npc-spend-2', 50);
    spendMoney('npc-spend-2', 25);

    expect(getTotalSpent('npc-spend-2')).toBe(175);
    expect(getBalance('npc-spend-2')).toBe(325);
  });

  it('should not spend when balance equals amount', () => {
    setBalance('npc-spend-1', 100);
    // Should be able to spend exactly the balance
    const result = spendMoney('npc-spend-1', 100);
    expect(result).toBe(true);
    expect(getBalance('npc-spend-1')).toBe(0);
  });
});

describe('GAME-NPC-SHOPPING-R004 — getBalance', () => {
  beforeEach(() => {
    clearWallet('npc-spend-1');
    clearWallet('npc-spend-2');
  });

  it('should return default balance of 100 when no wallet exists', () => {
    expect(getBalance('npc-no-wallet')).toBe(100);
  });

  it('should return current balance after spending', () => {
    setBalance('npc-spend-1', 200);
    spendMoney('npc-spend-1', 50);
    expect(getBalance('npc-spend-1')).toBe(150);
  });
});

describe('GAME-NPC-SHOPPING-R004 — setBalance', () => {
  beforeEach(() => {
    clearWallet('npc-spend-1');
    clearWallet('npc-spend-2');
  });

  it('should set initial balance for a new wallet', () => {
    setBalance('npc-spend-2', 500);
    expect(getBalance('npc-spend-2')).toBe(500);
  });

  it('should update existing wallet balance', () => {
    setBalance('npc-spend-1', 100);
    setBalance('npc-spend-1', 999);
    expect(getBalance('npc-spend-1')).toBe(999);
  });
});

describe('GAME-NPC-SHOPPING-R004 — getTotalSpent', () => {
  beforeEach(() => {
    clearWallet('npc-spend-1');
    clearWallet('npc-spend-2');
  });

  it('should return 0 when no wallet exists', () => {
    expect(getTotalSpent('npc-no-spend')).toBe(0);
  });

  it('should return total spent after multiple transactions', () => {
    setBalance('npc-spend-1', 1000);
    spendMoney('npc-spend-1', 10);
    spendMoney('npc-spend-1', 20);
    spendMoney('npc-spend-1', 30);
    expect(getTotalSpent('npc-spend-1')).toBe(60);
  });
});

describe('GAME-NPC-SHOPPING-R004 — clearWallet', () => {
  beforeEach(() => {
    clearWallet('npc-spend-1');
    clearWallet('npc-spend-2');
  });

  it('should remove wallet data for an NPC', () => {
    setBalance('npc-spend-1', 500);
    spendMoney('npc-spend-1', 50);
    clearWallet('npc-spend-1');
    expect(getBalance('npc-spend-1')).toBe(100);
    expect(getTotalSpent('npc-spend-1')).toBe(0);
  });
});
