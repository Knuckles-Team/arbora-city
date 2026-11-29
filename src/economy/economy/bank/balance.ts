// GAME-ECONOMY-BANK-R004 — Display bank balance
// spec: GAME-ECONOMY-BANK-R004

import { getAccount } from './create.js';

export interface BalanceDisplay {
  playerId: string;
  balance: number;
  hasAccount: boolean;
  formatted: string;
  accountCreated: number | null;
  lastUpdated: number | null;
}

/**
 * Build a balance display for a player.
 * Returns the balance if the player has an account, or a not-found state.
 */
export function displayBalance(playerId: string): BalanceDisplay {
  const account = getAccount(playerId);

  if (!account) {
    return {
      playerId,
      balance: 0,
      hasAccount: false,
      formatted: 'No account',
      accountCreated: null,
      lastUpdated: null,
    };
  }

  return {
    playerId,
    balance: account.balance,
    hasAccount: true,
    formatted: formatCurrency(account.balance),
    accountCreated: account.createdAt,
    lastUpdated: account.updatedAt,
  };
}

/** Format a balance as currency string. */
export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString()}`;
}

/** Format a balance with positive/negative indicator. */
export function formatSigned(amount: number): string {
  if (amount >= 0) return `+$${amount.toLocaleString()}`;
  return `-$${Math.abs(amount).toLocaleString()}`;
}

/** Check if a balance is positive. */
export function isPositive(balance: number): boolean {
  return balance > 0;
}

/** Check if a balance is zero. */
export function isZero(balance: number): boolean {
  return balance === 0;
}
