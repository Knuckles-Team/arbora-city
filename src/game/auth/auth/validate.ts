// spec: CITY-ONLINE-R004.5
// <CITY-ONLINE-R004.5-001>
// <CITY-ONLINE-R004.5-002>
// <CITY-ONLINE-R004.5-003>

import type { PlayerId, SessionToken, AuthError } from './types.js';

interface StoredSession {
  token: SessionToken;
  revoked: boolean;
  playerId: PlayerId;
  expiresAt: number;
}

/** Session store for validation lookups */
const sessionStore = new Map<string, StoredSession>();

/**
 * Validate a session token and return the associated player identity.
 * @param token - The session token to validate
 * @returns playerId if valid, null otherwise
 */
export function validateToken(token: SessionToken): PlayerId | null {
  const session = sessionStore.get(token);
  if (!session) {
    return null;
  }

  if (session.revoked) {
    return null;
  }

  // Check expiry
  if (Date.now() > session.expiresAt) {
    return null;
  }

  return session.playerId;
}

/**
 * Validate a token with full details including expiry.
 * @returns info object or error if invalid
 */
export function validateTokenDetailed(token: SessionToken): { valid: true; playerId: PlayerId; expiresAt: number } | { valid: false; error: AuthError } {
  const session = sessionStore.get(token);
  if (!session) {
    return { valid: false, error: { code: 'TOKEN_INVALID', message: 'Token not found' } };
  }

  if (session.revoked) {
    return { valid: false, error: { code: 'TOKEN_REVOKED', message: 'Token has been revoked' } };
  }

  if (Date.now() > session.expiresAt) {
    return { valid: false, error: { code: 'TOKEN_EXPIRED', message: 'Token has expired' } };
  }

  return { valid: true, playerId: session.playerId, expiresAt: session.expiresAt };
}

/**
 * Register a session token for validation.
 */
export function registerToken(playerId: PlayerId, token: SessionToken, expiresAt: number): void {
  sessionStore.set(token, { token, revoked: false, playerId, expiresAt });
}

/**
 * Clear all registered tokens (test helper).
 */
export function clearAllTokens(): void {
  sessionStore.clear();
}

/**
 * Validate the shape of an email address: one `@`, a non-empty local part,
 * and a dotted domain whose labels are non-empty. No whitespace is allowed.
 * @param email - The address to check
 * @returns true when the address is well-formed
 */
export function validateEmail(email: string): boolean {
  if (typeof email !== 'string' || email.length === 0 || email.length > 254) {
    return false;
  }
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email);
}
