// GAME-ECONOMY-BANK-R003 — Withdraw currency from a bank account
// spec: GAME-ECONOMY-BANK-R003

import { BankAccount, getAccount } from './create.js';

export interface WithdrawResult {
  success: boolean;
  playerId: string;
  amount: number;
  newBalance: number;
  previousBalance: number;
  error?: string;
}

/**
 * Withdraw currency from a player's bank account.
 * Fails if the player doesn't have enough balance.
 */
export function withdraw(playerId: string, amount: number): WithdrawResult {
  const account = getAccount(playerId);
  if (!account) {
    return { success: false, playerId, amount, newBalance: 0, previousBalance: 0, error: `No bank account for player ${playerId}` };
  }

  if (amount <= 0) {
    return { success: false, playerId, amount, newBalance: account.balance, previousBalance: account.balance, error: 'Withdrawal amount must be greater than 0' };
  }

  if (account.balance < amount) {
    return {
      success: false,
      playerId,
      amount,
      newBalance: account.balance,
      previousBalance: account.balance,
      error: `Insufficient funds: have ${account.balance}, requested ${amount}`,
    };
  }

  const previousBalance = account.balance;
  account.balance -= amount;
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
 * Withdraw all funds from the bank.
 */
export function withdrawAll(playerId: string): WithdrawResult {
  const account = getAccount(playerId);
  if (!account) {
    return { success: false, playerId, amount: 0, newBalance: 0, previousBalance: 0, error: `No bank account for player ${playerId}` };
  }

  if (account.balance <= 0) {
    return { success: false, playerId, amount: 0, newBalance: 0, previousBalance: 0, error: 'No funds to withdraw' };
  }

  const amount = account.balance;
  account.balance = 0;
  account.updatedAt = Date.now();

  return {
    success: true,
    playerId,
    amount,
    newBalance: 0,
    previousBalance: amount,
  };
}
