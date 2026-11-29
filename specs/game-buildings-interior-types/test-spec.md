# GAME-BUILDINGS-INTERIOR-TYPES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-INTERIOR-TYPES-R001 | Unit | Exercise the behaviour of: Define room types. | The case passes and the game state matches the row. | `tests/game/buildings-interior-types/test-001.test.ts::Define room types defines an office room type` |
| T-1002 | GAME-BUILDINGS-INTERIOR-TYPES-R002 | Unit | Exercise the behaviour of: Connect rooms. | The case passes and the game state matches the row. | `tests/game/buildings-interior-types/test-002.test.ts::Connect rooms creates a room connection` |
| T-1003 | GAME-BUILDINGS-INTERIOR-TYPES-R003 | Unit | Exercise the behaviour of: Furnish a room. | The case passes and the game state matches the row. | `tests/game/buildings-interior-types/test-003.test.ts::Furnish a room furnishes an office with furniture` |
| T-1004 | GAME-BUILDINGS-INTERIOR-TYPES-R004 | Unit | Exercise the behaviour of: Make room interactive. | The case passes and the game state matches the row. | `tests/game/buildings-interior-types/test-004.test.ts::Make room interactive makes a room interactive` |
