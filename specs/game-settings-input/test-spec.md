# GAME-SETTINGS-INPUT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SETTINGS-INPUT-R001 | Unit | Exercise the behaviour of: Configure a key binding. | The case passes and the game state matches the row. | `tests/game/settings-input/configure.test.ts::configure_a_key_binding` (planned) |
| T-1002 | GAME-SETTINGS-INPUT-R002 | Unit | Exercise the behaviour of: Set mouse sensitivity. | The case passes and the game state matches the row. | `tests/game/settings-input/sensitivity.test.ts::set_mouse_sensitivity` (planned) |
| T-1003 | GAME-SETTINGS-INPUT-R003 | Unit | Exercise the behaviour of: Set dead zone. | The case passes and the game state matches the row. | `tests/game/settings-input/deadzone.test.ts::set_dead_zone` (planned) |
| T-1004 | GAME-SETTINGS-INPUT-R004 | Unit | Exercise the behaviour of: Reset input settings. | The case passes and the game state matches the row. | `tests/game/settings-input/reset.test.ts::reset_input_settings` (planned) |
| T-1005 | GAME-SETTINGS-INPUT-R005 | Unit | Exercise the behaviour of: Save input settings. | The case passes and the game state matches the row. | `tests/game/settings-input/save.test.ts::save_input_settings` (planned) |
| T-1006 | GAME-SETTINGS-INPUT-R006 | Unit | Exercise the behaviour of: Load input settings. | The case passes and the game state matches the row. | `tests/game/settings-input/load.test.ts::load_input_settings` (planned) |
