# GAME-WEAPONS-BALLISTICS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-BALLISTICS-R001 | Unit | Exercise the behaviour of: Calculate bullet trajectory. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/trajectory.test.ts::calculate_bullet_trajectory` (planned) |
| T-1002 | GAME-WEAPONS-BALLISTICS-R002 | Unit | Exercise the behaviour of: Apply bullet drop. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/drop.test.ts::apply_bullet_drop` (planned) |
| T-1003 | GAME-WEAPONS-BALLISTICS-R003 | Unit | Exercise the behaviour of: Calculate damage falloff. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/falloff.test.ts::calculate_damage_falloff` (planned) |
| T-1004 | GAME-WEAPONS-BALLISTICS-R004 | Unit | Exercise the behaviour of: Apply armor penetration. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/penetrate.test.ts::apply_armor_penetration` (planned) |
| T-1005 | GAME-WEAPONS-BALLISTICS-R005 | Unit | Exercise the behaviour of: Handle ricochet. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/ricochet.test.ts::handle_ricochet` (planned) |
| T-1006 | GAME-WEAPONS-BALLISTICS-R006 | Unit | Exercise the behaviour of: Calculate muzzle velocity. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/trajectory.test.ts::calculate_muzzle_velocity` (planned) |
| T-1007 | GAME-WEAPONS-BALLISTICS-R007 | Unit | Exercise the behaviour of: Calculate wind drift. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/trajectory.test.ts::calculate_wind_drift` (planned) |
| T-1008 | GAME-WEAPONS-BALLISTICS-R008 | Unit | Exercise the behaviour of: Calculate bullet spread. | The case passes and the game state matches the row. | `tests/game/weapons-ballistics/spread.test.ts::calculate_bullet_spread` (planned) |
