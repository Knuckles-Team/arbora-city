# GAME-RENDERING-SHADOWS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-SHADOWS-R001 | Unit | Exercise the behaviour of: Generate shadow map. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-001.test.ts::Shadow map generation should generate a shadow map for a light source` |
| T-1002 | GAME-RENDERING-SHADOWS-R002 | Unit | Exercise the behaviour of: Apply shadow cascades. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-002.test.ts::Shadow cascades should set cascade count` |
| T-1003 | GAME-RENDERING-SHADOWS-R003 | Unit | Exercise the behaviour of: Filter shadow edges. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-003.test.ts::Shadow filtering should set filter type` |
| T-1004 | GAME-RENDERING-SHADOWS-R004 | Unit | Exercise the behaviour of: Update shadow position. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-004.test.ts::Shadow update should update shadow position` |
| T-1005 | GAME-RENDERING-SHADOWS-R005 | Unit | Exercise the behaviour of: Cast shadows. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-005.test.ts::Shadow casting should cast a shadow from a mesh` |
| T-1006 | GAME-RENDERING-SHADOWS-R006 | Unit | Exercise the behaviour of: Receive shadows. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-006.test.ts::Shadow receiving should register a shadow receiver` |
| T-1007 | GAME-RENDERING-SHADOWS-R007 | Unit | Exercise the behaviour of: Cull invisible shadows. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-007.test.ts::Shadow culling should cull all shadows` |
| T-1008 | GAME-RENDERING-SHADOWS-R008 | Unit | Exercise the behaviour of: Toggle shadows. | The case passes and the game state matches the row. | `tests/game/rendering-shadows/test-008.test.ts::Shadow toggle should toggle all shadows` |
