# GAME-MECHANICS-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MECHANICS-CORE-R001 | Contract | Start a game. | Game state created. | `game-mechanics-core/test-001.ts` |
| T-1002 | GAME-MECHANICS-CORE-R002 | Contract | Game tick. | Game state updated. | `game-mechanics-core/test-002.ts` |
| T-1003 | GAME-MECHANICS-CORE-R003 | Contract | Pause game. | Game loop paused. | `game-mechanics-core/test-003.ts` |
| T-1004 | GAME-MECHANICS-CORE-R004 | Contract | Resume game. | Game loop resumed. | `game-mechanics-core/test-004.ts` |
| T-1005 | GAME-MECHANICS-CORE-R005 | Contract | End session. | Session ended. | `game-mechanics-core/test-005.ts` |
| T-1006 | GAME-MECHANICS-CORE-R006 | Contract | Reset session. | Session reset. | `game-mechanics-core/test-006.ts` |
| T-1007 | GAME-MECHANICS-CORE-R007 | Contract | Game running. | Game time tracked. | `game-mechanics-core/test-007.ts` |
| T-1008 | GAME-MECHANICS-CORE-R008 | Contract | Save state. | State saved. | `game-mechanics-core/test-008.ts` |
