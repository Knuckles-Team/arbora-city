# GAME-MODES-TDM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-TDM-R001 | Contract | Start TDM. | TDM mode started. | `game-modes-tdm/test-001.ts` |
| T-1002 | GAME-MODES-TDM-R002 | Contract | Assign teams. | Teams assigned. | `game-modes-tdm/test-002.ts` |
| T-1003 | GAME-MODES-TDM-R003 | Contract | Kill registered. | Team kill tracked. | `game-modes-tdm/test-003.ts` |
| T-1004 | GAME-MODES-TDM-R004 | Contract | Show scores. | Scores displayed. | `game-modes-tdm/test-004.ts` |
| T-1005 | GAME-MODES-TDM-R005 | Contract | Spawn player. | Player spawned at team point. | `game-modes-tdm/test-005.ts` |
| T-1006 | GAME-MODES-TDM-R006 | Contract | Team chat. | Chat delivered to team. | `game-modes-tdm/test-006.ts` |
| T-1007 | GAME-MODES-TDM-R007 | Contract | End match. | Match ended. | `game-modes-tdm/test-007.ts` |
| T-1008 | GAME-MODES-TDM-R008 | Contract | Show scoreboard. | Scoreboard displayed. | `game-modes-tdm/test-008.ts` |
