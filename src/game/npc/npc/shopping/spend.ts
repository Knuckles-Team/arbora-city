// GAME-NPC-SHOPPING-R004

/**
 * Money spending by NPCs.
 * GAME-NPC-SHOPPING-R004
 */

import type { NpcId } from '../base-types.js';

export interface NpcWallet {
  npcId: NpcId;
  balance: number;
  totalSpent: number;
  lastUpdated: number;
}

const wallets = new Map<NpcId, NpcWallet>();

/**
 * Deduct money from an NPC's wallet on purchase.
 * GAME-NPC-SHOPPING-R004
 */
export function spendMoney(
  npcId: NpcId,
  amount: number
): boolean {
  let wallet = wallets.get(npcId);
  if (!wallet) {
    wallet = { npcId, balance: 100, totalSpent: 0, lastUpdated: Date.now() };
    wallets.set(npcId, wallet);
  }

  if (wallet.balance < amount) {
    return false;
  }

  wallet.balance -= amount;
  wallet.totalSpent += amount;
  wallet.lastUpdated = Date.now();
  return true;
}

export function getBalance(npcId: NpcId): number {
  const wallet = wallets.get(npcId);
  return wallet?.balance ?? 100;
}

export function setBalance(npcId: NpcId, balance: number): void {
  let wallet = wallets.get(npcId);
  if (!wallet) {
    wallet = { npcId, balance, totalSpent: 0, lastUpdated: Date.now() };
    wallets.set(npcId, wallet);
    return;
  }
  wallet.balance = balance;
  wallet.lastUpdated = Date.now();
}

export function getTotalSpent(npcId: NpcId): number {
  const wallet = wallets.get(npcId);
  return wallet?.totalSpent ?? 0;
}

export function clearWallet(npcId: NpcId): void {
  wallets.delete(npcId);
}
