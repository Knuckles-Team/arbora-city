# GAME-WEAPONS-COMBO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-COMBO-R001 | Unit | Exercise the behaviour of: Start combo counter. | The case passes and the game state matches the row. | `tests/game/weapons-combo/start.test.ts::start_combo_counter` (planned) |
| T-1002 | GAME-WEAPONS-COMBO-R002 | Unit | Exercise the behaviour of: Extend combo window. | The case passes and the game state matches the row. | `tests/game/weapons-combo/extend.test.ts::extend_combo_window` (planned) |
| T-1003 | GAME-WEAPONS-COMBO-R003 | Unit | Exercise the behaviour of: Apply combo bonus. | The case passes and the game state matches the row. | `tests/game/weapons-combo/bonus.test.ts::apply_combo_bonus` (planned) |
| T-1004 | GAME-WEAPONS-COMBO-R004 | Unit | Exercise the behaviour of: Reset combo on miss. | The case passes and the game state matches the row. | `tests/game/weapons-combo/reset.test.ts::reset_combo_on_miss` (planned) |
