# GAME-VEHICLE-CRASH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-CRASH-R001 | Unit | Exercise the behaviour of: Detect vehicle crash. | The case passes and the game state matches the row. | `tests/game/vehicle-crash/vehicle-crash.test.ts::detect_vehicle_crash` (planned) |
| T-1002 | GAME-VEHICLE-CRASH-R002 | Unit | Exercise the behaviour of: Calculate crash damage. | The case passes and the game state matches the row. | `tests/game/vehicle-crash/vehicle-crash.test.ts::calculate_crash_damage` (planned) |
| T-1003 | GAME-VEHICLE-CRASH-R003 | Unit | Exercise the behaviour of: Play crash sound. | The case passes and the game state matches the row. | `tests/game/vehicle-crash/vehicle-crash.test.ts::play_crash_sound` (planned) |
