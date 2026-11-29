# GAME-JOIN-AUTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-AUTH-R001 | Contract | Player joins. | Player authenticated. | `join-auth/test-001.ts` |
| T-1002 | GAME-JOIN-AUTH-R002 | Contract | Excessive joins. | Joins rate-limited. | `join-auth/test-002.ts` |
| T-1003 | GAME-JOIN-AUTH-R003 | Contract | Validate token. | Token validated. | `join-auth/test-003.ts` |
| T-1004 | GAME-JOIN-AUTH-R004 | Contract | Banned player tries to join. | Join rejected. | `join-auth/test-004.ts` |
| T-1005 | GAME-JOIN-AUTH-R005 | Contract | Establish connection. | Traffic encrypted. | `join-auth/test-005.ts` |
| T-1006 | GAME-JOIN-AUTH-R006 | Contract | Verify server. | Server identity verified. | `join-auth/test-006.ts` |
| T-1007 | GAME-JOIN-AUTH-R007 | Contract | Join attempt. | Attempt logged. | `join-auth/test-007.ts` |
| T-1008 | GAME-JOIN-AUTH-R008 | Contract | Spoof attempt. | Spoof detected and blocked. | `join-auth/test-008.ts` |
