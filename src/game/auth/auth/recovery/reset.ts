// spec: GAME-AUTH-RECOVERY-R001
// spec: GAME-AUTH-RECOVERY-R002
// <GAME-AUTH-RECOVERY-R001-001>
// <GAME-AUTH-RECOVERY-R001-002>
// <GAME-AUTH-RECOVERY-R001-003>
// <GAME-AUTH-RECOVERY-R002-001>
// <GAME-AUTH-RECOVERY-R002-002>
// <GAME-AUTH-RECOVERY-R002-003>

import type { PlayerId, ResetTokenEntry, AuthError } from '../types.js';

interface StoredPassword {
  passwordHash: string;
  email: string;
  verified: boolean;
}

/** Reset token store */
const resetStore = new Map<PlayerId, ResetTokenEntry>();

/** Password store keyed by player ID */
const passwordStore = new Map<PlayerId, StoredPassword>();

/** Token expiry: 15 minutes */
const TOKEN_EXPIRY_MS = 15 * 60 * 1000;

/**
 * Request a password reset link for a player.
 * Generates a reset token and returns it (in production, sends email).
 * @param playerId - The player requesting reset
 * @param email - The email to send the link to
 * @returns Reset token or error
 */
export async function requestPasswordReset(playerId: PlayerId, _email: string): Promise<{ token: string } | AuthError> {
  // Check player exists
  if (!passwordStore.has(playerId)) {
    return { code: 'ACCOUNT_NOT_FOUND', message: 'No account found for this email' };
  }

  // Check email is verified
  const stored = passwordStore.get(playerId)!;
  if (!stored.verified) {
    return { code: 'EMAIL_INVALID', message: 'Email must be verified before resetting password' };
  }

  // Generate reset token
  const token = await generateResetToken(playerId);

  resetStore.set(playerId, {
    token,
    playerId,
    createdAt: Date.now(),
    expiresAt: Date.now() + TOKEN_EXPIRY_MS,
    consumed: false,
  });

  return { token };
}

/**
 * Process a reset token and allow setting a new password.
 * @param playerId - The player
 * @param token - The reset token
 * @param newPassword - The new password
 * @returns error or void on success
 */
export async function processResetToken(
  playerId: PlayerId,
  token: string,
  newPassword: string,
): Promise<AuthError | null> {
  const entry = resetStore.get(playerId);
  if (!entry) {
    return { code: 'TOKEN_INVALID', message: 'Invalid reset token' };
  }

  if (entry.token !== token) {
    return { code: 'TOKEN_INVALID', message: 'Reset token does not match' };
  }

  if (entry.consumed) {
    return { code: 'TOKEN_EXPIRED', message: 'Reset token has already been used' };
  }

  if (Date.now() > entry.expiresAt) {
    return { code: 'TOKEN_EXPIRED', message: 'Reset token has expired' };
  }

  // Validate new password (simple check)
  if (newPassword.length < 8) {
    return { code: 'WEAK_PASSWORD', message: 'Password is too weak' };
  }

  // Apply the new password
  const stored = passwordStore.get(playerId);
  if (stored) {
    stored.passwordHash = await hashPassword(newPassword);
    passwordStore.set(playerId, stored);
  }

  // Mark token as consumed
  entry.consumed = true;
  resetStore.set(playerId, entry);

  return null;
}

/**
 * Check if a reset token is valid.
 */
export function isValidResetToken(playerId: PlayerId, token: string): boolean {
  const entry = resetStore.get(playerId);
  if (!entry) return false;
  if (entry.consumed) return false;
  if (Date.now() > entry.expiresAt) return false;
  return entry.token === token;
}

/**
 * Register a stored password for reset eligibility.
 */
export function registerPassword(playerId: PlayerId, hash: string, email: string, verified: boolean): void {
  passwordStore.set(playerId, { passwordHash: hash, email, verified });
}

/**
 * Clear all reset tokens (test helper).
 */
export function clearAllResetTokens(): void {
  resetStore.clear();
}

/**
 * Generate a reset token hex string.
 */
async function generateResetToken(playerId: PlayerId): Promise<string> {
  const salt = playerId;
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const raw = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  // Simple hash: combine with salt
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(raw + salt));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Simple password hash (production would use bcrypt).
 */
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(password));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}
