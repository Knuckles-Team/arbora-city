// spec: GAME-AUTH-R004
// <GAME-AUTH-R004-001>
// <GAME-AUTH-R004-002>
// <GAME-AUTH-R004-003>

import type { PlayerId, SessionToken } from './types.js';

interface StoredSession {
  token: SessionToken;
  revoked: boolean;
  playerId: PlayerId;
  expiresAt: number;
}

/** Session store with revocation tracking */
const sessionStore = new Map<string, StoredSession>();

/**
 * Revoke a session token, rendering it invalid for all operations.
 * @param token - The session token to revoke
 * @returns true if the token was found and revoked, false otherwise
 */
export function revokeSession(token: SessionToken): boolean {
  // Search by token value
  for (const [key, session] of sessionStore.entries()) {
    if (session.token === token && !session.revoked) {
      session.revoked = true;
      sessionStore.set(key, session);
      return true;
    }
  }
  return false;
}

/**
 * Revoke all sessions for a player.
 */
export function revokeAllSessions(playerId: PlayerId): void {
  for (const [key, session] of sessionStore.entries()) {
    if (session.playerId === playerId) {
      session.revoked = true;
      sessionStore.set(key, session);
    }
  }
}

/**
 * Check if a session token has been revoked.
 */
export function isRevoked(token: SessionToken): boolean {
  for (const session of sessionStore.values()) {
    if (session.token === token && session.revoked) {
      return true;
    }
  }
  return false;
}

/**
 * Register a session for revocation tracking.
 */
export function registerSession(playerId: PlayerId, token: SessionToken, expiresAt: number): void {
  sessionStore.set(token, { token, revoked: false, playerId, expiresAt });
}

/**
 * Clear all session data (test helper).
 */
export function clearAllSessions(): void {
  sessionStore.clear();
}
