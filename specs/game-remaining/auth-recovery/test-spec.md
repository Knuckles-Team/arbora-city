# GAME-AUTH-RECOVERY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-RECOVERY-R001 | Contract | Request password reset. | Reset email sent. | `auth-recovery/test-001.ts` |
| T-1002 | GAME-AUTH-RECOVERY-R002 | Contract | Submit reset token. | Password can be set. | `auth-recovery/test-002.ts` |
| T-1003 | GAME-AUTH-RECOVERY-R003 | Contract | Submit verification link. | Email verified. | `auth-recovery/test-003.ts` |
| T-1004 | GAME-AUTH-RECOVERY-R004 | Contract | Add recovery email. | Recovery email added and verified. | `auth-recovery/test-004.ts` |
| T-1005 | GAME-AUTH-RECOVERY-R005 | Contract | Detect suspicious activity. | Security alert sent to player. | `auth-recovery/test-005.ts` |
| T-1006 | GAME-AUTH-RECOVERY-R006 | Contract | Request login history. | Login history displayed. | `auth-recovery/test-006.ts` |
| T-1007 | GAME-AUTH-RECOVERY-R007 | Contract | Revoke all sessions. | All sessions terminated. | `auth-recovery/test-007.ts` |
| T-1008 | GAME-AUTH-RECOVERY-R008 | Contract | Submit deletion request. | Deletion queued and email sent. | `auth-recovery/test-008.ts` |
