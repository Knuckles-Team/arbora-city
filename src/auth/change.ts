// spec: GAME-AUTH-R008
// <GAME-AUTH-R008-001>
// <GAME-AUTH-R008-002>
// <GAME-AUTH-R008-003>

import type { PlayerId, AuthError } from './types.js';
import { hashPassword, verifyPassword, validatePassword, passwordPolicy } from './policy.js';

interface StoredCredential {
  passwordHash: string;
  createdAt: number;
}

/** Credential store keyed by player ID */
const credentialStore = new Map<PlayerId, StoredCredential>();

/**
 * Allow a player to change their password after verifying the old one.
 * @param playerId - The player whose password to change
 * @param oldPassword - The current password for verification
 * @param newPassword - The new password to set
 * @returns AuthError on failure, null on success
 */
export async function changePassword(
  playerId: PlayerId,
  oldPassword: string,
  newPassword: string,
): Promise<AuthError | null> {
  // Verify old password
  const stored = credentialStore.get(playerId);
  if (!stored) {
    return { code: 'ACCOUNT_NOT_FOUND', message: 'Account not found' };
  }

  const oldValid = await verifyPassword(oldPassword, stored.passwordHash);
  if (!oldValid) {
    return { code: 'INVALID_PASSWORD', message: 'Current password is incorrect' };
  }

  // Validate new password policy
  const violations = validatePassword(newPassword);
  if (violations.length > 0) {
    return {
      code: 'WEAK_PASSWORD',
      message: `Password does not meet policy: ${violations.join(', ')}`,
    };
  }

  // Prevent reusing the old password
  if (await verifyPassword(newPassword, stored.passwordHash)) {
    return { code: 'PASSWORD_MISMATCH', message: 'New password must differ from the old one' };
  }

  // Set new password
  const newHash = await hashPassword(newPassword);
  credentialStore.set(playerId, { passwordHash: newHash, createdAt: stored.createdAt });

  return null;
}

/**
 * Register a player's password hash before attempting change.
 */
export function registerPassword(playerId: PlayerId, hash: string, createdAt: number): void {
  credentialStore.set(playerId, { passwordHash: hash, createdAt });
}

/**
 * Clear all credentials (test helper).
 */
export function clearCredentials(): void {
  credentialStore.clear();
}
