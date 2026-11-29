# GAME-BUILDINGS-DOORS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-DOORS-R001 | Unit | Exercise the behaviour of: Open a door. | The case passes and the game state matches the row. | `tests/game/buildings-doors/open.test.ts::open_a_door` (planned) |
| T-1002 | GAME-BUILDINGS-DOORS-R002 | Unit | Exercise the behaviour of: Close a door. | The case passes and the game state matches the row. | `tests/game/buildings-doors/test-002.test.ts::Close a door closes a door` |
| T-1003 | GAME-BUILDINGS-DOORS-R003 | Unit | Exercise the behaviour of: Lock a door. | The case passes and the game state matches the row. | `tests/game/buildings-doors/test-003.test.ts::Lock a door locks a door` |
| T-1004 | GAME-BUILDINGS-DOORS-R004 | Unit | Exercise the behaviour of: Unlock a door. | The case passes and the game state matches the row. | `tests/game/buildings-doors/test-004.test.ts::Unlock a door unlocks a door with correct key` |
| T-1005 | GAME-BUILDINGS-DOORS-R005 | Unit | Exercise the behaviour of: Jam a door. | The case passes and the game state matches the row. | `tests/game/buildings-doors/test-005.test.ts::Jam a door jams a door` |
| T-1006 | GAME-BUILDINGS-DOORS-R006 | Unit | Exercise the behaviour of: Destroy a door. | The case passes and the game state matches the row. | `tests/game/buildings-doors/test-006.test.ts::Destroy a door destroys a door with enough damage` |
| T-1007 | GAME-BUILDINGS-DOORS-R007 | Unit | Exercise the behaviour of: Auto-close doors. | The case passes and the game state matches the row. | `tests/game/buildings-doors/test-007.test.ts::Auto-close doors enables auto-close` |
| T-1008 | GAME-BUILDINGS-DOORS-R008 | Unit | Exercise the behaviour of: Door sound effects. | The case passes and the game state matches the row. | `tests/game/buildings-doors/test-008.test.ts::Door sound effects plays open sound` |
