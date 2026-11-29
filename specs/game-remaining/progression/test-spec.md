# GAME-PROGRESSION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PROGRESSION-R001 | Contract | Award XP. | XP added to player total. | `progression/test-001.ts` |
| T-1002 | GAME-PROGRESSION-R002 | Contract | Calculate level. | Correct level determined. | `progression/test-002.ts` |
| T-1003 | GAME-PROGRESSION-R003 | Contract | Player gains enough XP. | Level-up event triggered. | `progression/test-003.ts` |
| T-1004 | GAME-PROGRESSION-R004 | Contract | Show progress. | Progress bar and percentage shown. | `progression/test-004.ts` |
| T-1005 | GAME-PROGRESSION-R005 | Contract | Query level requirements. | XP requirements returned. | `progression/test-005.ts` |
| T-1006 | GAME-PROGRESSION-R006 | Contract | Level up. | Level reward granted. | `progression/test-006.ts` |
| T-1007 | GAME-PROGRESSION-R007 | Contract | Show history. | Level history displayed. | `progression/test-007.ts` |
| T-1008 | GAME-PROGRESSION-R008 | Contract | Reset progression. | Progression reset. | `progression/test-008.ts` |
