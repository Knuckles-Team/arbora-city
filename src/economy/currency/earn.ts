// <SPEC-ID>-R007
// GAME-ECONOMY-CURRENCY-R007
// Earn money. The game adds money to a wallet from mission completion or activity.

import type { Wallet, Transaction } from './types.js';
import { addMoney } from './add.js';
import { recordTransaction } from './history.js';
import { getWallet } from './create.js';

export function earnMoney(playerId: string, amount: number, description: string): Wallet {
  addMoney(playerId, amount, `Earn: ${description}`);

  // Record the earn transaction
  const tx: Transaction = {
    id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    playerId,
    type: 'earn',
    amount,
    description: `Earn: ${description}`,
    timestamp: Date.now(),
  };
  recordTransaction(tx);

  // Return the updated wallet
  return getWallet(playerId)!;
}
