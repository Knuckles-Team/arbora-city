# GAME-MODES-FFA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-FFA-R001 | Contract | Start FFA. | FFA mode started. | `game-modes-ffa/test-001.ts` |
| T-1002 | GAME-MODES-FFA-R002 | Contract | Kill registered. | Kill tracked. | `game-modes-ffa/test-002.ts` |
| T-1003 | GAME-MODES-FFA-R003 | Contract | Death registered. | Death tracked. | `game-modes-ffa/test-003.ts` |
| T-1004 | GAME-MODES-FFA-R004 | Contract | Spawn player. | Player spawned. | `game-modes-ffa/test-004.ts` |
| T-1005 | GAME-MODES-FFA-R005 | Contract | Player dies. | Player eliminated. | `game-modes-ffa/test-005.ts` |
| T-1006 | GAME-MODES-FFA-R006 | Contract | Respawn. | Player respawned. | `game-modes-ffa/test-006.ts` |
| T-1007 | GAME-MODES-FFA-R007 | Contract | End match. | Match ended. | `game-modes-ffa/test-007.ts` |
| T-1008 | GAME-MODES-FFA-R008 | Contract | Show scoreboard. | Scoreboard displayed. | `game-modes-ffa/test-008.ts` |
