# GAME-CITY-POWER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-POWER-R001 | Contract | Generate. | Power generated. | `city-power/test-001.ts` |
| T-1002 | GAME-CITY-POWER-R002 | Contract | Distribute. | Power distributed. | `city-power/test-002.ts` |
| T-1003 | GAME-CITY-POWER-R003 | Contract | Trigger. | Blackout triggered. | `city-power/test-003.ts` |
| T-1004 | GAME-CITY-POWER-R004 | Contract | Restore. | Power restored. | `city-power/test-004.ts` |
| T-1005 | GAME-CITY-POWER-R005 | Contract | Darken. | Area darkened. | `city-power/test-005.ts` |
| T-1006 | GAME-CITY-POWER-R006 | Contract | Cause. | Blackout caused. | `city-power/test-006.ts` |
