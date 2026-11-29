// spec: GAME-AUTH-R002
// <GAME-AUTH-R002-001>
// <GAME-AUTH-R002-002>
// <GAME-AUTH-R002-003>

import type { RegisterPayload, PlayerId } from './types.js';
import { hashPassword, validatePassword, passwordPolicy } from './policy.js';
import { validateEmail } from './validate.js';
import type { AuthError } from './types.js';

/** In-memory credential store */
const credentialStore = new Map<PlayerId, { passwordHash: string; email: string }>();

/**
 * Register a new player account.
 * @param payload - PlayerId, password, and email
 * @returns AuthError on failure, void on success
 */
export async function registerAccount(payload: RegisterPayload): Promise<AuthError | null> {
  // Check uniqueness
  if (credentialStore.has(payload.playerId)) {
    return { code: 'ACCOUNT_EXISTS', message: 'Player ID already exists' };
  }

  // Validate email format
  if (!validateEmail(payload.email)) {
    return { code: 'EMAIL_INVALID', message: 'Invalid email format' };
  }

  // Enforce password policy
  const policyViolations = validatePassword(payload.password, passwordPolicy);
  if (policyViolations.length > 0) {
    return {
      code: 'WEAK_PASSWORD',
      message: `Password does not meet policy: ${policyViolations.join(', ')}`,
    };
  }

  // Store hashed credentials
  const hash = await hashPassword(payload.password);
  credentialStore.set(payload.playerId, { passwordHash: hash, email: payload.email });

  return null;
}

/**
 * Check if a player ID is already taken.
 */
export function isPlayerIdAvailable(playerId: PlayerId): boolean {
  return !credentialStore.has(playerId);
}

/**
 * Clear the credential store (test helper).
 */
export function clearCredentials(): void {
  credentialStore.clear();
}
