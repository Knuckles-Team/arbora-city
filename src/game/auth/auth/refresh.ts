// spec: GAME-AUTH-R003
// <GAME-AUTH-R003-001>
// <GAME-AUTH-R003-002>
// <GAME-AUTH-R003-003>

import type { AuthResult, SessionToken, RefreshToken, PlayerId } from './types.js';

interface StoredSession {
  token: SessionToken;
  refresh: RefreshToken;
  playerId: PlayerId;
  expiresAt: number;
}

/** Session store mapping playerId -> stored session */
const sessionStore = new Map<PlayerId, StoredSession>();

/**
 * Refresh an expired session token using a valid refresh token.
 * Returns a new access token without re-authentication.
 * @param playerId - Player ID
 * @param refreshToken - The stored refresh token
 * @returns AuthResult with new token on success
 */
export function refreshSession(playerId: PlayerId, refreshToken: RefreshToken): AuthResult {
  const stored = sessionStore.get(playerId);
  if (!stored) {
    return { success: false, error: { code: 'TOKEN_EXPIRED', message: 'No active session' } };
  }

  // Validate refresh token matches
  if (stored.refresh !== refreshToken) {
    return { success: false, error: { code: 'TOKEN_INVALID', message: 'Invalid refresh token' } };
  }

  // Generate new access token
  const newToken = generateToken();
  const now = Date.now();
  const expiresIn = 3600_000;

  sessionStore.set(playerId, {
    ...stored,
    token: newToken,
    expiresAt: now + expiresIn,
  });

  return {
    success: true,
    playerId,
    token: newToken,
    refreshToken: stored.refresh,
  };
}

/**
 * Store a session for future refresh.
 */
export function storeSession(playerId: PlayerId, token: SessionToken, refresh: RefreshToken, expiresAt: number): void {
  sessionStore.set(playerId, { token, refresh, playerId, expiresAt });
}

/**
 * Generate a secure random token.
 */
function generateToken(): SessionToken {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Clear all sessions (test helper).
 */
export function clearSessions(): void {
  sessionStore.clear();
}
