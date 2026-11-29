# GAME-INPUT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-INPUT-R001 | Unit | Exercise the behaviour of: Map keyboard keys to actions. | The case passes and the game state matches the row. | `tests/game/input/mapping.test.ts::map_keyboard_keys_to_actions` (planned) |
| T-1002 | GAME-INPUT-R002 | Unit | Exercise the behaviour of: Map mouse buttons to actions. | The case passes and the game state matches the row. | `tests/game/input/mapping.test.ts::map_mouse_buttons_to_actions` (planned) |
| T-1003 | GAME-INPUT-R003 | Unit | Exercise the behaviour of: Read key state. | The case passes and the game state matches the row. | `tests/game/input/state.test.ts::read_key_state` (planned) |
| T-1004 | GAME-INPUT-R004 | Unit | Exercise the behaviour of: Read mouse state. | The case passes and the game state matches the row. | `tests/game/input/state.test.ts::read_mouse_state` (planned) |
| T-1005 | GAME-INPUT-R005 | Unit | Exercise the behaviour of: Configure input bindings. | The case passes and the game state matches the row. | `tests/game/input/configure.test.ts::configure_input_bindings` (planned) |
| T-1006 | GAME-INPUT-R006 | Unit | Exercise the behaviour of: Detect key press. | The case passes and the game state matches the row. | `tests/game/input/detect.test.ts::detect_key_press` (planned) |
| T-1007 | GAME-INPUT-R007 | Unit | Exercise the behaviour of: Handle input events. | The case passes and the game state matches the row. | `tests/game/input/events.test.ts::handle_input_events` (planned) |
| T-1008 | GAME-INPUT-R008 | Unit | Exercise the behaviour of: Reset input bindings. | The case passes and the game state matches the row. | `tests/game/input/reset.test.ts::reset_input_bindings` (planned) |
