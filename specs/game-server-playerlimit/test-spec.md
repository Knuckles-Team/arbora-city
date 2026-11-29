# GAME-SERVER-PLAYERLIMIT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-PLAYERLIMIT-R001 | Contract | Enforce. | Limit enforced. | `server-playerlimit/test-001.ts` |
| T-1002 | GAME-SERVER-PLAYERLIMIT-R002 | Contract | Manage. | Queue managed. | `server-playerlimit/test-002.ts` |
| T-1003 | GAME-SERVER-PLAYERLIMIT-R003 | Contract | Notify. | Notification sent. | `server-playerlimit/test-003.ts` |
