// <SPEC-ID>-R003
// GAME-ECONOMY-CURRENCY-R003
// Add money to wallet. The game adds money to a player's wallet from a reward or transaction.

import type { Wallet } from './types.js';
import { getWallet, createWallet } from './create.js';

export function addMoney(playerId: string, amount: number, description: string = 'Added'): Wallet {
  let wallet = getWallet(playerId);
  if (!wallet) {
    wallet = createWallet(playerId);
  }

  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }

  const maxBalance = 1_000_000;
  if (wallet.balance + amount > maxBalance) {
    throw new Error(`Balance would exceed maximum: ${maxBalance}`);
  }

  wallet.balance += amount;
  wallet.updatedAt = Date.now();
  return wallet;
}
