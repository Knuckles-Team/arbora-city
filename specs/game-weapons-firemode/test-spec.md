# GAME-WEAPONS-FIREMODE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-FIREMODE-R001 | Unit | Exercise the behaviour of: Define fire modes. | The case passes and the game state matches the row. | `tests/game/weapons-firemode/define.test.ts::define_fire_modes` (planned) |
| T-1002 | GAME-WEAPONS-FIREMODE-R002 | Unit | Exercise the behaviour of: Cycle fire mode. | The case passes and the game state matches the row. | `tests/game/weapons-firemode/cycle.test.ts::cycle_fire_mode` (planned) |
| T-1003 | GAME-WEAPONS-FIREMODE-R003 | Unit | Exercise the behaviour of: Display fire mode. | The case passes and the game state matches the row. | `tests/game/weapons-firemode/display.test.ts::display_fire_mode` (planned) |
| T-1004 | GAME-WEAPONS-FIREMODE-R004 | Unit | Exercise the behaviour of: Restrict fire modes. | The case passes and the game state matches the row. | `tests/game/weapons-firemode/restrict.test.ts::restrict_fire_modes` (planned) |
