# GAME-VEHICLE-REPAIR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-REPAIR-R001 | Unit | Exercise the behaviour of: Track vehicle damage. | The case passes and the game state matches the row. | `tests/game/vehicle-repair/track.test.ts::track_vehicle_damage` (planned) |
| T-1002 | GAME-VEHICLE-REPAIR-R002 | Unit | Exercise the behaviour of: Calculate repair cost. | The case passes and the game state matches the row. | `tests/game/vehicle-repair/cost.test.ts::calculate_repair_cost` (planned) |
| T-1003 | GAME-VEHICLE-REPAIR-R003 | Unit | Exercise the behaviour of: Repair at garage. | The case passes and the game state matches the row. | `tests/game/vehicle-repair/repair.test.ts::repair_at_garage` (planned) |
| T-1004 | GAME-VEHICLE-REPAIR-R004 | Unit | Exercise the behaviour of: Place garage. | The case passes and the game state matches the row. | `tests/game/vehicle-repair/place.test.ts::place_garage` (planned) |
| T-1005 | GAME-VEHICLE-REPAIR-R005 | Unit | Exercise the behaviour of: Deduct repair cost. | The case passes and the game state matches the row. | `tests/game/vehicle-repair/deduct.test.ts::deduct_repair_cost` (planned) |
