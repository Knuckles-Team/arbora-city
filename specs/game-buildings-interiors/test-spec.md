# GAME-BUILDINGS-INTERIORS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-INTERIORS-R001 | Unit | Exercise the behaviour of: Generate building rooms. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/test-001.test.ts::Generate building rooms generates rooms in a building` |
| T-1002 | GAME-BUILDINGS-INTERIORS-R002 | Unit | Exercise the behaviour of: Navigate interior rooms. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/test-002.test.ts::Navigate interior rooms navigates between connected rooms` |
| T-1003 | GAME-BUILDINGS-INTERIORS-R003 | Unit | Exercise the behaviour of: Place interior furniture. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/test-003.test.ts::Place interior furniture places furniture` |
| T-1004 | GAME-BUILDINGS-INTERIORS-R004 | Unit | Exercise the behaviour of: Interact with interior objects. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/interact.test.ts::interact_with_interior_objects` (planned) |
| T-1005 | GAME-BUILDINGS-INTERIORS-R005 | Unit | Exercise the behaviour of: Open and close doors. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/doors.test.ts::open_and_close_doors` (planned) |
| T-1006 | GAME-BUILDINGS-INTERIORS-R006 | Unit | Exercise the behaviour of: Light interior rooms. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/lighting.test.ts::light_interior_rooms` (planned) |
| T-1007 | GAME-BUILDINGS-INTERIORS-R007 | Unit | Exercise the behaviour of: Spawn interior NPCs. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/npcs.test.ts::spawn_interior_npcs` (planned) |
| T-1008 | GAME-BUILDINGS-INTERIORS-R008 | Unit | Exercise the behaviour of: Detect interior visibility. | The case passes and the game state matches the row. | `tests/game/buildings-interiors/visibility.test.ts::detect_interior_visibility` (planned) |
