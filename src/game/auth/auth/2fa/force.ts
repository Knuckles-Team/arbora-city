// spec: GAME-AUTH-2FA-R008
// <GAME-AUTH-2FA-R008-001>
// <GAME-AUTH-2FA-R008-002>
// <GAME-AUTH-2FA-R008-003>

import type { PlayerId, SessionToken } from '../types.js';

interface SessionRecord {
  playerId: PlayerId;
  token: SessionToken;
  requires2Fa: boolean;
  createdAt: number;
}

/** Session store with 2FA re-auth flag */
const sessionStore = new Map<SessionToken, SessionRecord>();

/**
 * Force re-authentication with 2FA for all sessions.
 * Marks all active sessions of the player as requiring 2FA re-validation.
 * @param playerId - The player to force re-authentication for
 */
export function forceReAuth(playerId: PlayerId): void {
  for (const [, session] of sessionStore.entries()) {
    if (session.playerId === playerId) {
      session.requires2Fa = true;
    }
  }
}

/**
 * Check if a session requires 2FA re-authentication.
 */
export function requires2Fa(token: SessionToken): boolean {
  return sessionStore.get(token)?.requires2Fa ?? false;
}

/**
 * Clear the 2FA re-auth requirement after successful verification.
 */
export function clearReAuthRequirement(token: SessionToken): void {
  const session = sessionStore.get(token);
  if (session) {
    session.requires2Fa = false;
  }
}

/**
 * Register a session for re-auth tracking.
 */
export function registerSession(playerId: PlayerId, token: SessionToken): void {
  sessionStore.set(token, {
    playerId,
    token,
    requires2Fa: false,
    createdAt: Date.now(),
  });
}

/**
 * Get the number of sessions requiring re-auth.
 */
export function getReAuthCount(playerId: PlayerId): number {
  let count = 0;
  for (const session of sessionStore.values()) {
    if (session.playerId === playerId && session.requires2Fa) {
      count++;
    }
  }
  return count;
}

/**
 * Clear all sessions (test helper).
 */
export function clearAllSessions(): void {
  sessionStore.clear();
}
