// GAME-NPC-SHOPPING-R003 / R004 — Buy and spend
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-SHOPPING-R003 — Shop purchase', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should buy an item', async () => {
    const { visitShop } = await import('../../src/npc/shopping/visit.ts');
    const { buyItem } = await import('../../src/npc/shopping/buy.ts');

    visitShop('npc-buy', 'shop-1', 100);
    const result = buyItem('npc-buy', 'item-1', 30);
    expect(result.successful).toBe(true);
  });

  it('should fail when insufficient funds', async () => {
    const { visitShop } = await import('../../src/npc/shopping/visit.ts');
    const { buyItem } = await import('../../src/npc/shopping/buy.ts');

    visitShop('npc-nofunds', 'shop-1', 10);
    const result = buyItem('npc-nofunds', 'item-1', 50);
    expect(result.successful).toBe(false);
    expect(result.reason).toBe('insufficient_funds');
  });

  it('should fail when no active session', async () => {
    const { buyItem } = await import('../../src/npc/shopping/buy.ts');

    const result = buyItem('npc-no-sess', 'item-1', 10);
    expect(result.successful).toBe(false);
    expect(result.reason).toBe('no_active_session');
  });

  it('should spend money from wallet', async () => {
    const { visitShop } = await import('../../src/npc/shopping/visit.ts');
    const { buyItem } = await import('../../src/npc/shopping/buy.ts');
    const { getBalance, setBalance } = await import('../../src/npc/shopping/spend.ts');

    visitShop('npc-wallet', 'shop-1', 100);
    setBalance('npc-wallet', 100);
    buyItem('npc-wallet', 'item-1', 25);
    expect(getBalance('npc-wallet')).toBe(75);
  });

  it('should buy all items', async () => {
    const { visitShop } = await import('../../src/npc/shopping/visit.ts');
    const { buyItem } = await import('../../src/npc/shopping/buy.ts');

    visitShop('npc-all', 'shop-1', 200);
    const results = buyItem('npc-all', 'item-1', 50);
    const results2 = buyItem('npc-all', 'item-2', 50);
    expect(results.successful).toBe(true);
    expect(results2.successful).toBe(true);
  });

  it('should not buy all when insufficient funds', async () => {
    const { visitShop } = await import('../../src/npc/shopping/visit.ts');
    const { buyAll } = await import('../../src/npc/shopping/buy.ts');

    visitShop('npc-all-bad', 'shop-1', 10);
    const results = buyAll('npc-all-bad', [
      { itemId: 'item-1', price: 50 },
      { itemId: 'item-2', price: 50 },
    ]);
    for (const r of results) {
      expect(r.successful).toBe(false);
    }
  });

  it('should increment current step on purchase', async () => {
    const { visitShop, getActiveSession } = await import('../../src/npc/shopping/visit.ts');
    const { buyItem } = await import('../../src/npc/shopping/buy.ts');

    visitShop('npc-step', 'shop-1', 100);
    const session = getActiveSession('npc-step');
    expect(session!.currentStep).toBe(0);
    buyItem('npc-step', 'item-1', 10);
    expect(getActiveSession('npc-step')!.currentStep).toBe(1);
  });
});

describe('GAME-NPC-SHOPPING-R004 — Money spending', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should deduct money from wallet', async () => {
    const { spendMoney, getBalance } = await import('../../src/npc/shopping/spend.ts');

    spendMoney('npc-spender', 30);
    expect(getBalance('npc-spender')).toBe(70); // defaults to 100
  });

  it('should return false when insufficient balance', async () => {
    const { spendMoney } = await import('../../src/npc/shopping/spend.ts');

    spendMoney('npc-no-money', 100); // drains to 0
    expect(spendMoney('npc-no-money', 1)).toBe(false);
  });

  it('should default balance to 100', async () => {
    const { getBalance } = await import('../../src/npc/shopping/spend.ts');
    expect(getBalance('npc-fresh')).toBe(100);
  });

  it('should set custom balance', async () => {
    const { setBalance, getBalance } = await import('../../src/npc/shopping/spend.ts');

    setBalance('npc-set', 500);
    expect(getBalance('npc-set')).toBe(500);
  });

  it('should track total spent', async () => {
    const { spendMoney, getTotalSpent, clearWallet } = await import('../../src/npc/shopping/spend.ts');

    spendMoney('npc-track', 10);
    spendMoney('npc-track', 20);
    expect(getTotalSpent('npc-track')).toBe(30);
    clearWallet('npc-track');
  });

  it('should clear wallet', async () => {
    const { spendMoney, setBalance, getBalance, clearWallet } =
      await import('../../src/npc/shopping/spend.ts');

    setBalance('npc-clear', 200);
    spendMoney('npc-clear', 50);
    clearWallet('npc-clear');
    expect(getBalance('npc-clear')).toBe(100); // back to default
  });
});
