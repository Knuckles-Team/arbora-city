# GAME-PLAYER-STATS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-STATS-R001 | Contract | Record a stat. | Stat recorded. | `player-stats/test-001.ts` |
| T-1002 | GAME-PLAYER-STATS-R002 | Contract | Query player stats. | Statistics returned. | `player-stats/test-002.ts` |
| T-1003 | GAME-PLAYER-STATS-R003 | Contract | Calculate win rate. | Win rate calculated. | `player-stats/test-003.ts` |
| T-1004 | GAME-PLAYER-STATS-R004 | Contract | Request breakdown. | Detailed stats displayed. | `player-stats/test-004.ts` |
| T-1005 | GAME-PLAYER-STATS-R005 | Contract | Track play time. | Play time tracked. | `player-stats/test-005.ts` |
| T-1006 | GAME-PLAYER-STATS-R006 | Contract | Rank by statistic. | Players ranked. | `player-stats/test-006.ts` |
| T-1007 | GAME-PLAYER-STATS-R007 | Contract | Generate summary. | Career summary generated. | `player-stats/test-007.ts` |
| T-1008 | GAME-PLAYER-STATS-R008 | Contract | Reset statistics. | Statistics reset. | `player-stats/test-008.ts` |
