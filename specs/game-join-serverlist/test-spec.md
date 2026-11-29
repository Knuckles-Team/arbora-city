# GAME-JOIN-SERVERLIST — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-SERVERLIST-R001 | Contract | Query servers. | Server list returned. | `join-serverlist/test-001.ts` |
| T-1002 | GAME-JOIN-SERVERLIST-R002 | Contract | Apply filter. | Filtered list shown. | `join-serverlist/test-002.ts` |
| T-1003 | GAME-JOIN-SERVERLIST-R003 | Contract | Sort list. | List sorted. | `join-serverlist/test-003.ts` |
| T-1004 | GAME-JOIN-SERVERLIST-R004 | Contract | Select server. | Connection initiated. | `join-serverlist/test-004.ts` |
| T-1005 | GAME-JOIN-SERVERLIST-R005 | Contract | Favorite server. | Server added to favorites. | `join-serverlist/test-005.ts` |
| T-1006 | GAME-JOIN-SERVERLIST-R006 | Contract | Unfavorite server. | Server removed from favorites. | `join-serverlist/test-006.ts` |
| T-1007 | GAME-JOIN-SERVERLIST-R007 | Contract | Rate server. | Rating recorded. | `join-serverlist/test-007.ts` |
| T-1008 | GAME-JOIN-SERVERLIST-R008 | Contract | Search. | Matching servers shown. | `join-serverlist/test-008.ts` |
