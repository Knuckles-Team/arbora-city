# GAME-VEHICLE-FUEL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-FUEL-R001 | Unit | Exercise the behaviour of: Define fuel capacity. | The case passes and the game state matches the row. | `tests/game/vehicle-fuel/define.test.ts::define_fuel_capacity` (planned) |
| T-1002 | GAME-VEHICLE-FUEL-R002 | Unit | Exercise the behaviour of: Consume fuel. | The case passes and the game state matches the row. | `tests/game/vehicle-fuel/consume.test.ts::consume_fuel` (planned) |
| T-1003 | GAME-VEHICLE-FUEL-R003 | Unit | Exercise the behaviour of: Display fuel gauge. | The case passes and the game state matches the row. | `tests/game/vehicle-fuel/gauge.test.ts::display_fuel_gauge` (planned) |
| T-1004 | GAME-VEHICLE-FUEL-R004 | Unit | Exercise the behaviour of: Refuel at station. | The case passes and the game state matches the row. | `tests/game/vehicle-fuel/refuel.test.ts::refuel_at_station` (planned) |
| T-1005 | GAME-VEHICLE-FUEL-R005 | Unit | Exercise the behaviour of: Run out of fuel. | The case passes and the game state matches the row. | `tests/game/vehicle-fuel/empty.test.ts::run_out_of_fuel` (planned) |
