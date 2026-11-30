// <SPEC-ID>-R006
// GAME-ECONOMY-CURRENCY-R006
// Spend money. The game deducts money from a wallet for a purchase.

import type { Wallet, Transaction } from './types.js';
import { getWallet, createWallet } from './create.js';
import { recordTransaction } from './history.js';

export function spendMoney(playerId: string, amount: number, description: string): Wallet {
  // Must have a wallet to spend
  const wallet = getWallet(playerId);
  if (!wallet) {
    throw new Error(`No wallet found for player: ${playerId}`);
  }

  // Check sufficient balance
  if (wallet.balance < amount) {
    throw new Error('Insufficient balance');
  }

  // Deduct from balance
  wallet.balance -= amount;
  wallet.updatedAt = Date.now();

  // Record the spend transaction
  const tx: Transaction = {
    id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    playerId,
    type: 'spend',
    amount,
    description: `Spend: ${description}`,
    timestamp: Date.now(),
  };
  recordTransaction(tx);

  return wallet;
}
