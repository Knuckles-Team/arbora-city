// <SPEC-ID>-R008
// GAME-ECONOMY-CURRENCY-R008
// Transfer history. The game tracks and displays a player's transaction history.

import type { Transaction, Wallet } from './types.js';
import { getWallet, createWallet } from './create.js';

const transactions = new Map<string, Transaction[]>();

export function recordTransaction(transaction: Transaction): void {
  const wallet = getWallet(transaction.playerId);
  if (!wallet) {
    createWallet(transaction.playerId);
  }

  if (!transactions.has(transaction.playerId)) {
    transactions.set(transaction.playerId, []);
  }

  transactions.get(transaction.playerId)!.push(transaction);
}

export function getTransactionHistory(playerId: string, limit: number = 50): Transaction[] {
  return transactions.get(playerId) ?? [];
}

export function getRecentTransactions(playerId: string, count: number): Transaction[] {
  const history = getTransactionHistory(playerId);
  return history.slice(-count);
}
