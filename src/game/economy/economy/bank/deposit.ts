// GAME-ECONOMY-BANK-R002 — Deposit currency into a bank account
// spec: GAME-ECONOMY-BANK-R002

import { BankAccount, getAccount } from './create.js';

export interface DepositResult {
  success: boolean;
  playerId: string;
  amount: number;
  newBalance: number;
  previousBalance: number;
  error?: string;
}

/**
 * Deposit currency into a player's bank account.
 * The amount is added to the balance (can include 0 or negative for corrections).
 */
export function deposit(playerId: string, amount: number): DepositResult {
  const account = getAccount(playerId);
  if (!account) {
    return { success: false, playerId, amount, newBalance: 0, previousBalance: 0, error: `No bank account for player ${playerId}` };
  }

  if (amount <= 0) {
    return { success: false, playerId, amount, newBalance: account.balance, previousBalance: account.balance, error: 'Deposit amount must be greater than 0' };
  }

  const previousBalance = account.balance;
  account.balance += amount;
  account.updatedAt = Date.now();

  return {
    success: true,
    playerId,
    amount,
    newBalance: account.balance,
    previousBalance,
  };
}

/**
 * Deposit a specific amount, capped at a maximum balance.
 */
export function depositCapped(playerId: string, amount: number, maxBalance: number): DepositResult {
  const account = getAccount(playerId);
  if (!account) {
    return { success: false, playerId, amount, newBalance: 0, previousBalance: 0, error: `No bank account for player ${playerId}` };
  }

  const previousBalance = account.balance;
  const cappedAmount = Math.min(amount, maxBalance - previousBalance);
  account.balance += cappedAmount;
  account.updatedAt = Date.now();

  return {
    success: true,
    playerId,
    amount: cappedAmount,
    newBalance: account.balance,
    previousBalance,
  };
}

/**
 * Deposit from an external source (e.g., NPC reward).
 */
export function depositFrom(
  playerId: string,
  amount: number,
  sourceId: string,
): DepositResult {
  // Reuse the standard deposit logic
  return deposit(playerId, amount);
}
