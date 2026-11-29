# GAME-RENDERING-LOD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-LOD-R001 | Unit | Exercise the behaviour of: Define LOD levels. | The case passes and the game state matches the row. | `tests/game/rendering-lod/test-001.test.ts::LOD definition should define custom LOD levels` |
| T-1002 | GAME-RENDERING-LOD-R002 | Unit | Exercise the behaviour of: Switch LOD based on distance. | The case passes and the game state matches the row. | `tests/game/rendering-lod/test-002.test.ts::LOD switching should switch LOD level for an object based on distance` |
| T-1003 | GAME-RENDERING-LOD-R003 | Unit | Exercise the behaviour of: Set LOD distances. | The case passes and the game state matches the row. | `tests/game/rendering-lod/test-003.test.ts::Distance settings should return default distances for unknown object` |
| T-1004 | GAME-RENDERING-LOD-R004 | Unit | Exercise the behaviour of: Fade LOD transitions. | The case passes and the game state matches the row. | `tests/game/rendering-lod/test-004.test.ts::LOD fading should set fade duration` |
