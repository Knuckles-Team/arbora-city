# GAME-SERVER-BROWSING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-BROWSING-R001 | Contract | Open server browser. | Servers listed with info. | `server-browsing/test-001.ts` |
| T-1002 | GAME-SERVER-BROWSING-R002 | Contract | Apply filter. | List shows matching servers only. | `server-browsing/test-002.ts` |
| T-1003 | GAME-SERVER-BROWSING-R003 | Contract | Search for a term. | Matching servers shown. | `server-browsing/test-003.ts` |
| T-1004 | GAME-SERVER-BROWSING-R004 | Contract | Sort by player count. | Servers sorted accordingly. | `server-browsing/test-004.ts` |
| T-1005 | GAME-SERVER-BROWSING-R005 | Contract | Refresh list. | List updated with current data. | `server-browsing/test-005.ts` |
| T-1006 | GAME-SERVER-BROWSING-R006 | Contract | Select and connect. | Connection initiated to server. | `server-browsing/test-006.ts` |
| T-1007 | GAME-SERVER-BROWSING-R007 | Contract | View server ratings. | Average rating and review count shown. | `server-browsing/test-007.ts` |
| T-1008 | GAME-SERVER-BROWSING-R008 | Contract | Submit a rating. | Rating recorded and average updated. | `server-browsing/test-008.ts` |
| T-1009 | GAME-SERVER-BROWSING-R009 | Contract | Mark server as favorite. | Server added to favorites list. | `server-browsing/test-009.ts` |
| T-1010 | GAME-SERVER-BROWSING-R010 | Contract | Tag a server. | Tag applied to server listing. | `server-browsing/test-010.ts` |
