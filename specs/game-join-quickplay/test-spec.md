# GAME-JOIN-QUICKPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-QUICKPLAY-R001 | Contract | Click quick play. | Quick play search started. | `join-quickplay/test-001.ts` |
| T-1002 | GAME-JOIN-QUICKPLAY-R002 | Contract | Search complete. | Best server selected. | `join-quickplay/test-002.ts` |
| T-1003 | GAME-JOIN-QUICKPLAY-R003 | Contract | Connect. | Connection to best server. | `join-quickplay/test-003.ts` |
| T-1004 | GAME-JOIN-QUICKPLAY-R004 | Contract | No server available. | New server created. | `join-quickplay/test-004.ts` |
| T-1005 | GAME-JOIN-QUICKPLAY-R005 | Contract | Show info. | Server info displayed. | `join-quickplay/test-005.ts` |
| T-1006 | GAME-JOIN-QUICKPLAY-R006 | Contract | Cancel. | Quick play cancelled. | `join-quickplay/test-006.ts` |
