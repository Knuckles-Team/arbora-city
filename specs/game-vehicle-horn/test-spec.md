# GAME-VEHICLE-HORN — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-HORN-R001 | Unit | Exercise the behaviour of: Activate vehicle horn. | The case passes and the game state matches the row. | `tests/game/vehicle-horn/vehicle-horn.test.ts::activate_vehicle_horn` (planned) |
| T-1002 | GAME-VEHICLE-HORN-R002 | Unit | Exercise the behaviour of: Deactivate vehicle horn. | The case passes and the game state matches the row. | `tests/game/vehicle-horn/vehicle-horn.test.ts::deactivate_vehicle_horn` (planned) |
| T-1003 | GAME-VEHICLE-HORN-R003 | Unit | Exercise the behaviour of: Set horn duration. | The case passes and the game state matches the row. | `tests/game/vehicle-horn/vehicle-horn.test.ts::set_horn_duration` (planned) |
