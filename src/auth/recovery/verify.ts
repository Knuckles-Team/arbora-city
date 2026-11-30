// spec: GAME-AUTH-RECOVERY-R003
// <GAME-AUTH-RECOVERY-R003-001>
// <GAME-AUTH-RECOVERY-R003-002>
// <GAME-AUTH-RECOVERY-R003-003>

import type { PlayerId, AuthError } from '../types.js';

interface StoredAccount {
  email: string;
  verified: boolean;
  emailVerificationToken?: string;
}

/** Account store keyed by player ID */
const store = new Map<PlayerId, StoredAccount>();

/**
 * Verify a player's email address through a confirmation link.
 * @param playerId - The player verifying email
 * @param token - The verification token from the email link
 * @returns error if invalid, null on success
 */
export function verifyEmail(playerId: PlayerId, token: string): AuthError | null {
  const account = store.get(playerId);
  if (!account) {
    return { code: 'ACCOUNT_NOT_FOUND', message: 'Account not found' };
  }

  if (account.verified) {
    return { code: 'EMAIL_ALREADY_VERIFIED', message: 'Email is already verified' };
  }

  if (account.emailVerificationToken !== token) {
    return { code: 'TOKEN_INVALID', message: 'Invalid verification token' };
  }

  account.verified = true;
  account.emailVerificationToken = undefined;
  store.set(playerId, account);

  return null;
}

/**
 * Check if an email is verified.
 */
export function isVerified(playerId: PlayerId): boolean {
  return store.get(playerId)?.verified ?? false;
}

/**
 * Start the email verification process (generate a token).
 */
export function startVerification(playerId: PlayerId, email: string): { token: string } | AuthError {
  let account = store.get(playerId);

  if (!account) {
    // Create a provisional account
    account = { email, verified: false, emailVerificationToken: generateToken() };
    store.set(playerId, account);
    return { token: account.emailVerificationToken };
  }

  // Reset existing verification
  account.verified = false;
  account.emailVerificationToken = generateToken();
  account.email = email;
  store.set(playerId, account);

  return { token: account.emailVerificationToken };
}

/**
 * Register an account for email verification tracking.
 */
export function registerAccount(playerId: PlayerId, email: string, verified: boolean): void {
  store.set(playerId, { email, verified });
}

/**
 * Get the stored email.
 */
export function getEmail(playerId: PlayerId): string | null {
  return store.get(playerId)?.email ?? null;
}

/**
 * Clear all accounts (test helper).
 */
export function clearAllAccounts(): void {
  store.clear();
}

function generateToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
