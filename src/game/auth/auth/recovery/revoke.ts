// spec: GAME-AUTH-RECOVERY-R007
// <GAME-AUTH-RECOVERY-R007-001>
// <GAME-AUTH-RECOVERY-R007-002>
// <GAME-AUTH-RECOVERY-R007-003>

import type { PlayerId, SessionToken } from '../types.js';

interface StoredSession {
  token: SessionToken;
  playerId: PlayerId;
  active: boolean;
  createdAt: number;
}

/** Active sessions */
const sessionStore = new Map<SessionToken, StoredSession>();

/**
 * Revoke all active sessions for a player.
 * Terminates all sessions for security reasons.
 * @param playerId - The player whose sessions to revoke
 */
export function revokeAllSessions(playerId: PlayerId): number {
  let count = 0;

  for (const [, session] of sessionStore.entries()) {
    if (session.playerId === playerId && session.active) {
      session.active = false;
      sessionStore.set(session.token, session);
      count++;
    }
  }

  return count;
}

/**
 * Check if a session is still active.
 */
export function isActiveSession(token: SessionToken): boolean {
  return sessionStore.get(token)?.active ?? false;
}

/**
 * Register an active session.
 */
export function registerSession(playerId: PlayerId, token: SessionToken): void {
  sessionStore.set(token, { token, playerId, active: true, createdAt: Date.now() });
}

/**
 * Get the number of active sessions for a player.
 */
export function getActiveSessionCount(playerId: PlayerId): number {
  let count = 0;
  for (const session of sessionStore.values()) {
    if (session.playerId === playerId && session.active) {
      count++;
    }
  }
  return count;
}

/**
 * Get all active sessions.
 */
export function getAllActiveSessions(): { token: SessionToken; playerId: PlayerId }[] {
  return Array.from(sessionStore.values())
    .filter(s => s.active)
    .map(s => ({ token: s.token, playerId: s.playerId }));
}

/**
 * Clear all sessions (test helper).
 */
export function clearAllSessions(): void {
  sessionStore.clear();
}
