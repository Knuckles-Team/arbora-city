// <SPEC-ID>-R004
// GAME-ECONOMY-CURRENCY-R004
// Remove money from wallet. The game removes money from a player's wallet for a purchase or penalty.

import type { Wallet } from './types.js';
import { getWallet } from './create.js';

export function removeMoney(playerId: string, amount: number, description: string = 'Removed'): Wallet {
  const wallet = getWallet(playerId);
  if (!wallet) {
    throw new Error(`No wallet found for player: ${playerId}`);
  }

  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }

  if (wallet.balance < amount) {
    throw new Error(`Insufficient balance: ${wallet.balance} < ${amount}`);
  }

  wallet.balance -= amount;
  wallet.updatedAt = Date.now();
  return wallet;
}
