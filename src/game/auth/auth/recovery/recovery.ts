// spec: GAME-AUTH-RECOVERY-R004
// <GAME-AUTH-RECOVERY-R004-001>
// <GAME-AUTH-RECOVERY-R004-002>
// <GAME-AUTH-RECOVERY-R004-003>

import type { PlayerId, EmailAddress, AuthError } from '../types.js';

interface StoredAccount {
  email: string;
  verified: boolean;
  recoveryEmails: EmailAddress[];
}

/** Account store keyed by player ID */
const store = new Map<PlayerId, StoredAccount>();

const MAX_RECOVERY_EMAILS = 3;

/**
 * Add a recovery email address to a player's account.
 * Maximum of 3 recovery emails per account.
 * @param playerId - The player
 * @param recoveryEmail - The email to add
 * @returns error or null on success
 */
export function addRecoveryEmail(
  playerId: PlayerId,
  recoveryEmail: EmailAddress,
): AuthError | null {
  const account = store.get(playerId);
  if (!account) {
    return { code: 'ACCOUNT_NOT_FOUND', message: 'Account not found' };
  }

  // Check for duplicates
  if (account.recoveryEmails.includes(recoveryEmail)) {
    return { code: 'EMAIL_INVALID', message: 'Recovery email already added' };
  }

  // Enforce limit
  if (account.recoveryEmails.length >= MAX_RECOVERY_EMAILS) {
    return { code: 'EMAIL_INVALID', message: `Maximum ${MAX_RECOVERY_EMAILS} recovery emails allowed` };
  }

  account.recoveryEmails.push(recoveryEmail);
  store.set(playerId, account);

  return null;
}

/**
 * List recovery emails for a player.
 */
export function listRecoveryEmails(playerId: PlayerId): EmailAddress[] {
  return store.get(playerId)?.recoveryEmails ?? [];
}

/**
 * Remove a recovery email.
 */
export function removeRecoveryEmail(playerId: PlayerId, email: EmailAddress): boolean {
  const account = store.get(playerId);
  if (!account) return false;

  const filtered = account.recoveryEmails.filter(e => e !== email);
  if (filtered.length === account.recoveryEmails.length) return false;

  account.recoveryEmails = filtered;
  store.set(playerId, account);
  return true;
}

/**
 * Get a recovery email by index.
 */
export function getRecoveryEmail(playerId: PlayerId, index: number): EmailAddress | null {
  const account = store.get(playerId);
  if (!account || index < 0 || index >= account.recoveryEmails.length) {
    return null;
  }
  return account.recoveryEmails[index];
}

/**
 * Get maximum recovery emails allowed.
 */
export function getMaxRecoveryEmails(): number {
  return MAX_RECOVERY_EMAILS;
}

/**
 * Register an account with recovery emails.
 */
export function registerAccount(
  playerId: PlayerId,
  email: string,
  verified: boolean,
  recoveryEmails: EmailAddress[] = [],
): void {
  store.set(playerId, { email, verified, recoveryEmails });
}

/**
 * Clear all accounts (test helper).
 */
export function clearAllAccounts(): void {
  store.clear();
}
