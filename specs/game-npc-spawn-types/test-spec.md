# GAME-NPC-SPAWN-TYPES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-SPAWN-TYPES-R001 | Integration | Exercise the behaviour of: Define spawn point. | The case passes and the game state matches the row. | `tests/game/npc/test-spawn-types.test.ts::GAME-NPC-SPAWN-TYPES — Spawn point definition (R001) should define a spawn definition and return it` |
| T-1002 | GAME-NPC-SPAWN-TYPES-R002 | Integration | Exercise the behaviour of: Assign spawn type. | The case passes and the game state matches the row. | `tests/game/npc/test-spawn-types.test.ts::Spawn type assignment should assign a spawn type to a point` |
| T-1003 | GAME-NPC-SPAWN-TYPES-R003 | Integration | Exercise the behaviour of: Limit spawn rate. | The case passes and the game state matches the row. | `tests/game/npc/test-spawn-types.test.ts::Spawn rate limiting should allow spawning when under rate limit` |
| T-1004 | GAME-NPC-SPAWN-TYPES-R004 | Integration | Exercise the behaviour of: Select spawn point. | The case passes and the game state matches the row. | `tests/game/npc/test-spawn-types.test.ts::Spawn point selection should select a random spawn point` |
