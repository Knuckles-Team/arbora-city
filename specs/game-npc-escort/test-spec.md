# GAME-NPC-ESCORT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-ESCORT-R001 | Integration | Exercise the behaviour of: Assign escort task. | The case passes and the game state matches the row. | `tests/game/npc/test-escort.test.ts::Escort assignment should assign an escort task` |
| T-1002 | GAME-NPC-ESCORT-R002 | Integration | Exercise the behaviour of: Follow player. | The case passes and the game state matches the row. | `tests/game/npc/test-escort.test.ts::Escort following should make NPC follow player` |
| T-1003 | GAME-NPC-ESCORT-R003 | Integration | Exercise the behaviour of: Pathfind escort path. | The case passes and the game state matches the row. | `tests/game/npc/test-escort.test.ts::Escort pathfinding should find escort path` |
| T-1004 | GAME-NPC-ESCORT-R004 | Integration | Exercise the behaviour of: Protect player. | The case passes and the game state matches the row. | `tests/game/npc/test-escort.test.ts::Escort following should make NPC follow player` |
| T-1005 | GAME-NPC-ESCORT-R005 | Integration | Exercise the behaviour of: Cancel escort. | The case passes and the game state matches the row. | `tests/game/npc/test-escort.test.ts::Escort cancellation should cancel escort` |
