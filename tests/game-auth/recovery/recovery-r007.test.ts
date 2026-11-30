// spec: RECOVERY-R007
import { describe, it, expect } from 'vitest';
import { revokeAllSessions, isActiveSession, registerSession, getActiveSessionCount, getAllActiveSessions, clearAllSessions } from '../../../src/auth/recovery/revoke.ts';
describe('RECOVERY-R007', () => {
  it('exports revokeAllSessions', () => {
    expect(typeof revokeAllSessions).toBe('function');
  });
  it('exports isActiveSession', () => {
    expect(typeof isActiveSession).toBe('function');
  });
  it('exports registerSession', () => {
    expect(typeof registerSession).toBe('function');
  });
  it('exports getActiveSessionCount', () => {
    expect(typeof getActiveSessionCount).toBe('function');
  });
  it('exports getAllActiveSessions', () => {
    expect(typeof getAllActiveSessions).toBe('function');
  });
  it('exports clearAllSessions', () => {
    expect(typeof clearAllSessions).toBe('function');
  });
});
