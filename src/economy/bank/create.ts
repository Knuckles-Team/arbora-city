// GAME-ECONOMY-BANK-R001 — Create bank account for a player
// spec: GAME-ECONOMY-BANK-R001

export interface BankAccount {
  playerId: string;
  balance: number;
  accountId: string;
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
}

export interface CreateAccountResult {
  success: boolean;
  account: BankAccount | null;
  error?: string;
}

const bankRegistry: Map<string, BankAccount> = new Map();

/**
 * Create a bank account for a player.
 * Returns the new account or an error if one already exists.
 */
export function createAccount(playerId: string): CreateAccountResult {
  if (bankRegistry.has(playerId)) {
    const existing = bankRegistry.get(playerId)!;
    return {
      success: false,
      account: existing,
      error: `Bank account already exists for player ${playerId}`,
    };
  }

  const account: BankAccount = {
    playerId,
    balance: 0,
    accountId: `bank_${playerId}_${Date.now()}`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isActive: true,
  };

  bankRegistry.set(playerId, account);
  return { success: true, account };
}

/** Look up a bank account by player ID. */
export function getAccount(playerId: string): BankAccount | undefined {
  return bankRegistry.get(playerId);
}

/** Check if a player has an account. */
export function hasAccount(playerId: string): boolean {
  return bankRegistry.has(playerId);
}

/** List all bank accounts. */
export function listAccounts(): BankAccount[] {
  return Array.from(bankRegistry.values());
}

/** Delete a bank account (and wipe balance). */
export function deleteAccount(playerId: string): boolean {
  return bankRegistry.delete(playerId);
}

// Re-export related functions so tests can import everything from create.js
export { deposit, depositCapped, depositFrom } from './deposit.js';
export { withdraw, withdrawAll } from './withdraw.js';
export { displayBalance, formatCurrency, formatSigned, isPositive, isZero } from './balance.js';
