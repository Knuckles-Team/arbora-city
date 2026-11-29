# GAME-RANK-TIERS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RANK-TIERS-R001 | Contract | Define a tier. | Rank tier created. | `rank-tiers/test-001.ts` |
| T-1002 | GAME-RANK-TIERS-R002 | Contract | Place a player. | Player placed in initial rank. | `rank-tiers/test-002.ts` |
| T-1003 | GAME-RANK-TIERS-R003 | Contract | Advance tier. | Player moved to next tier. | `rank-tiers/test-003.ts` |
| T-1004 | GAME-RANK-TIERS-R004 | Contract | Player inactive. | Rank decayed. | `rank-tiers/test-004.ts` |
| T-1005 | GAME-RANK-TIERS-R005 | Contract | Display rank. | Rank and division shown. | `rank-tiers/test-005.ts` |
| T-1006 | GAME-RANK-TIERS-R006 | Contract | Complete ranked match. | MMR change calculated. | `rank-tiers/test-006.ts` |
| T-1007 | GAME-RANK-TIERS-R007 | Contract | Show progress. | Rank progress displayed. | `rank-tiers/test-007.ts` |
| T-1008 | GAME-RANK-TIERS-R008 | Contract | Reset standings. | Standings reset. | `rank-tiers/test-008.ts` |
