# GAME-MODES-SURVIVAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-SURVIVAL-R001 | Contract | Start survival. | Survival mode started. | `game-modes-survival/test-001.ts` |
| T-1002 | GAME-MODES-SURVIVAL-R002 | Contract | Spawn wave. | Wave spawned. | `game-modes-survival/test-002.ts` |
| T-1003 | GAME-MODES-SURVIVAL-R003 | Contract | Wave complete. | Difficulty increased. | `game-modes-survival/test-003.ts` |
| T-1004 | GAME-MODES-SURVIVAL-R004 | Contract | Kill registered. | Kill tracked. | `game-modes-survival/test-004.ts` |
| T-1005 | GAME-MODES-SURVIVAL-R005 | Contract | Wave complete. | Wave completed. | `game-modes-survival/test-005.ts` |
| T-1006 | GAME-MODES-SURVIVAL-R006 | Contract | Player dies. | Elimination handled. | `game-modes-survival/test-006.ts` |
| T-1007 | GAME-MODES-SURVIVAL-R007 | Contract | All eliminated. | Run ended. | `game-modes-survival/test-007.ts` |
| T-1008 | GAME-MODES-SURVIVAL-R008 | Contract | Show stats. | Stats displayed. | `game-modes-survival/test-008.ts` |
