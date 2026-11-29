# GAME-AUTH-SECURITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-SECURITY-R001 | Contract | Submit multiple login attempts. | Attempts rate-limited after threshold. | `auth-security/test-001.ts` |
| T-1002 | GAME-AUTH-SECURITY-R002 | Contract | Exceed failed attempt threshold. | Account locked for the cooldown period. | `auth-security/test-002.ts` |
| T-1003 | GAME-AUTH-SECURITY-R003 | Contract | Submit rapid login attempts. | Attack detected and blocked. | `auth-security/test-003.ts` |
| T-1004 | GAME-AUTH-SECURITY-R004 | Contract | Validate session origin. | Session validated as from known origin. | `auth-security/test-004.ts` |
| T-1005 | GAME-AUTH-SECURITY-R005 | Contract | Detect anomaly. | Alert sent to player. | `auth-security/test-005.ts` |
| T-1006 | GAME-AUTH-SECURITY-R006 | Contract | Trigger secret rotation. | Session secrets rotated. | `auth-security/test-006.ts` |
| T-1007 | GAME-AUTH-SECURITY-R007 | Contract | Authenticate a new user. | New session ID generated. | `auth-security/test-007.ts` |
| T-1008 | GAME-AUTH-SECURITY-R008 | Contract | Process login events. | Patterns monitored and flagged. | `auth-security/test-008.ts` |
