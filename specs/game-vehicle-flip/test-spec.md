# GAME-VEHICLE-FLIP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-FLIP-R001 | Unit | Exercise the behaviour of: Detect vehicle flip. | The case passes and the game state matches the row. | `tests/game/vehicle-flip/vehicle-flip.test.ts::detect_vehicle_flip` (planned) |
| T-1002 | GAME-VEHICLE-FLIP-R002 | Unit | Exercise the behaviour of: Recover from flip. | The case passes and the game state matches the row. | `tests/game/vehicle-flip/vehicle-flip.test.ts::recover_from_flip` (planned) |
| T-1003 | GAME-VEHICLE-FLIP-R003 | Unit | Exercise the behaviour of: Apply flip damage. | The case passes and the game state matches the row. | `tests/game/vehicle-flip/vehicle-flip.test.ts::apply_flip_damage` (planned) |
