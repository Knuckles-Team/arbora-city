// <SPEC-ID>-R001
// GAME-ECONOMY-CURRENCY-R001
// Create a player wallet. The game creates a new wallet with an initial balance for a player.

import type { Wallet } from './types.js';

let nextId = 0;
const wallets = new Map<string, Wallet>();

export function createWallet(playerId: string, initialBalance: number = 0): Wallet {
  if (wallets.has(playerId)) {
    throw new Error(`Wallet already exists for player: ${playerId}`);
  }

  const wallet: Wallet = {
    playerId,
    balance: initialBalance,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  wallets.set(playerId, wallet);
  return wallet;
}

export function getWallet(playerId: string): Wallet | undefined {
  return wallets.get(playerId);
}

// Re-export related functions so tests can import everything from create.js
export { queryBalance, queryWallet } from './query.js';
export { addMoney } from './add.js';
export { removeMoney } from './remove.js';
export { transferMoney } from './transfer.js';
export { spendMoney } from './spend.js';
export { earnMoney } from './earn.js';
export { recordTransaction, getTransactionHistory, getRecentTransactions } from './history.js';
