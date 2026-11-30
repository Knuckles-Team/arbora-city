// spec: GAME-AUTH
import { describe, it, expect, beforeEach } from 'vitest';
import {
  revokeAllSessions,
  isActiveSession,
  registerSession,
  getActiveSessionCount,
  getAllActiveSessions,
  clearAllSessions,
} from '../../src/auth/recovery/revoke.ts';

describe('GAME-AUTH — Session revocation and management', () => {
  beforeEach(() => {
    clearAllSessions();
  });

  it('should register a session and return it in getAllActiveSessions', () => {
    registerSession('player-1', 'token-1');
    const sessions = getAllActiveSessions();
    expect(sessions).toHaveLength(1);
    expect(sessions[0].token).toBe('token-1');
    expect(sessions[0].playerId).toBe('player-1');
  });

  it('isActiveSession should return true for a registered session', () => {
    registerSession('player-1', 'token-1');
    expect(isActiveSession('token-1')).toBe(true);
  });

  it('isActiveSession should return false for an unknown token', () => {
    expect(isActiveSession('nonexistent')).toBe(false);
  });

  it('getActiveSessionCount should return 0 when no sessions exist', () => {
    expect(getActiveSessionCount('player-1')).toBe(0);
  });

  it('getActiveSessionCount should return 1 for a registered session', () => {
    registerSession('player-1', 'token-1');
    expect(getActiveSessionCount('player-1')).toBe(1);
  });

  it('getActiveSessionCount should return 0 after revoking all sessions', () => {
    registerSession('player-1', 'token-1');
    registerSession('player-2', 'token-2');
    revokeAllSessions('player-1');
    expect(getActiveSessionCount('player-1')).toBe(0);
    // player-2 should still be active
    expect(getActiveSessionCount('player-2')).toBe(1);
  });

  it('revokeAllSessions should return the count of revoked sessions', () => {
    registerSession('player-1', 'token-1');
    registerSession('player-1', 'token-2');
    registerSession('player-2', 'token-3');
    const count = revokeAllSessions('player-1');
    expect(count).toBe(2);
  });

  it('revokeAllSessions should not affect other players', () => {
    registerSession('player-1', 'token-1');
    registerSession('player-2', 'token-2');
    revokeAllSessions('player-1');
    expect(isActiveSession('token-2')).toBe(true);
  });

  it('clearAllSessions should clear all sessions', () => {
    registerSession('player-1', 'token-1');
    registerSession('player-2', 'token-2');
    clearAllSessions();
    expect(isActiveSession('token-1')).toBe(false);
    expect(isActiveSession('token-2')).toBe(false);
    expect(getAllActiveSessions()).toHaveLength(0);
  });

  it('multiple sessions for the same player should all be revoked', () => {
    registerSession('player-1', 'token-1');
    registerSession('player-1', 'token-2');
    registerSession('player-1', 'token-3');
    const count = revokeAllSessions('player-1');
    expect(count).toBe(3);
    expect(getActiveSessionCount('player-1')).toBe(0);
  });

  it('getAllActiveSessions should only include active sessions', () => {
    registerSession('player-1', 'token-1');
    registerSession('player-2', 'token-2');
    revokeAllSessions('player-1');
    const active = getAllActiveSessions();
    expect(active).toHaveLength(1);
    expect(active[0].token).toBe('token-2');
  });

  it('should handle session with empty playerId', () => {
    registerSession('', 'token-empty');
    expect(isActiveSession('token-empty')).toBe(true);
    expect(getAllActiveSessions()).toHaveLength(1);
  });
});
