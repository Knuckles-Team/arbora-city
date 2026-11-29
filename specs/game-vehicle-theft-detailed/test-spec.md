# GAME-VEHICLE-THEFT-DETAIL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-THEFT-DETAIL-R001 | Unit | Exercise the behaviour of: Attempt vehicle theft. | The case passes and the game state matches the row. | `tests/game/vehicle-theft-detailed/vehicle-theft-detail.test.ts::attempt_vehicle_theft` (planned) |
| T-1002 | GAME-VEHICLE-THEFT-DETAIL-R002 | Unit | Exercise the behaviour of: Play theft animation. | The case passes and the game state matches the row. | `tests/game/vehicle-theft-detailed/vehicle-theft-detail.test.ts::play_theft_animation` (planned) |
| T-1003 | GAME-VEHICLE-THEFT-DETAIL-R003 | Unit | Exercise the behaviour of: Calculate theft success. | The case passes and the game state matches the row. | `tests/game/vehicle-theft-detailed/vehicle-theft-detail.test.ts::calculate_theft_success` (planned) |
| T-1004 | GAME-VEHICLE-THEFT-DETAIL-R004 | Unit | Exercise the behaviour of: Detect theft attempt. | The case passes and the game state matches the row. | `tests/game/vehicle-theft-detailed/vehicle-theft-detail.test.ts::detect_theft_attempt` (planned) |
| T-1005 | GAME-VEHICLE-THEFT-DETAIL-R005 | Unit | Exercise the behaviour of: Raise wanted level. | The case passes and the game state matches the row. | `tests/game/vehicle-theft-detailed/vehicle-theft-detail.test.ts::raise_wanted_level` (planned) |
