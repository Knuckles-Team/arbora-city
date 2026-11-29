# GAME-BUILDINGS-STAIRS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-STAIRS-R001 | Unit | Exercise the behaviour of: Generate building stairs. | The case passes and the game state matches the row. | `tests/game/buildings-stairs/test-001.test.ts::Generate building stairs generates stairs between floors` |
| T-1002 | GAME-BUILDINGS-STAIRS-R002 | Unit | Exercise the behaviour of: Place elevators. | The case passes and the game state matches the row. | `tests/game/buildings-stairs/test-002.test.ts::Place elevators places an elevator` |
| T-1003 | GAME-BUILDINGS-STAIRS-R003 | Unit | Exercise the behaviour of: Navigate stairs. | The case passes and the game state matches the row. | `tests/game/buildings-stairs/test-003.test.ts::Navigate stairs navigates up stairs` |
| T-1004 | GAME-BUILDINGS-STAIRS-R004 | Unit | Exercise the behaviour of: Ride an elevator. | The case passes and the game state matches the row. | `tests/game/buildings-stairs/test-004.test.ts::Ride an elevator rides an elevator to target floor` |
| T-1005 | GAME-BUILDINGS-STAIRS-R005 | Unit | Exercise the behaviour of: Call an elevator. | The case passes and the game state matches the row. | `tests/game/buildings-stairs/test-005.test.ts::Call an elevator calls nearest elevator` |
| T-1006 | GAME-BUILDINGS-STAIRS-R006 | Unit | Exercise the behaviour of: Count building floors. | The case passes and the game state matches the row. | `tests/game/buildings-stairs/test-006.test.ts::Count building floors counts floors from staircases` |
