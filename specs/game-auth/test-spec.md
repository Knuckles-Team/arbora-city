# GAME-AUTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-R001 | Contract | Submit credentials. | Session token is returned. | `auth/test-001.ts` |
| T-1002 | GAME-AUTH-R002 | Contract | Submit registration. | New account created with unique ID. | `auth/test-002.ts` |
| T-1003 | GAME-AUTH-R003 | Contract | Submit expired token. | New valid token is returned. | `auth/test-003.ts` |
| T-1004 | GAME-AUTH-R004 | Contract | Revoke a token. | Token is invalidated. | `auth/test-004.ts` |
| T-1005 | GAME-AUTH-R005 | Contract | Submit a token. | Token validity confirmed with player ID. | `auth/test-005.ts` |
| T-1006 | GAME-AUTH-R006 | Contract | Submit invalid credentials. | Error message and rate limit applied. | `auth/test-006.ts` |
| T-1007 | GAME-AUTH-R007 | Contract | Submit weak password. | Password rejected with policy explanation. | `auth/test-007.ts` |
| T-1008 | GAME-AUTH-R008 | Contract | Submit old and new passwords. | Password changed successfully. | `auth/test-008.ts` |
