// spec: GAME-AUTH-R001
// <GAME-AUTH-R001-001>
// <GAME-AUTH-R001-002>
// <GAME-AUTH-R001-003>

import type { AuthResult, SessionToken, RefreshToken, PlayerId, LoginPayload } from './types.js';
import { hashPassword, verifyPassword } from './policy.js';

/** In-memory token store keyed by player ID */
const sessionStore = new Map<PlayerId, { token: SessionToken; refresh: RefreshToken; expiresAt: number }>();

/** In-memory credential store keyed by player ID */
const credentialStore = new Map<PlayerId, { passwordHash: string; email: string }>();

/**
 * Generate a cryptographically secure random token hex string.
 */
function generateToken(): SessionToken {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a refresh token (48-byte hex).
 */
function generateRefreshToken(): RefreshToken {
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Authenticate a player with credentials and return a session token.
 * @param playerId - Unique player identifier
 * @param password - Plain-text password to verify
 * @returns AuthResult with session token on success
 */
export function authenticate(playerId: PlayerId, password: string): AuthResult {
  // Check account exists
  const stored = credentialStore.get(playerId);
  if (!stored) {
    return { success: false, error: { code: 'ACCOUNT_NOT_FOUND', message: 'Account not found' } };
  }

  // Verify password
  const valid = verifyPassword(password, stored.passwordHash);
  if (!valid) {
    return { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } };
  }

  // Issue tokens
  const token = generateToken();
  const refreshToken = generateRefreshToken();
  const now = Date.now();
  const expiresIn = 3600_000; // 1 hour

  sessionStore.set(playerId, { token, refresh: refreshToken, expiresAt: now + expiresIn });

  return {
    success: true,
    playerId,
    token,
    refreshToken,
  };
}

/**
 * Get the current session info for a player, if any.
 */
export function getSessionInfo(playerId: PlayerId): { token: SessionToken; expiresAt: number } | null {
  return sessionStore.get(playerId) ?? null;
}

/**
 * Clear all auth state. Used in tests and shutdown.
 */
export function clearAllState(): void {
  sessionStore.clear();
  credentialStore.clear();
}
