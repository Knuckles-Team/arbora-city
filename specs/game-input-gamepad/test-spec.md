# GAME-INPUT-GAMEPAD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-INPUT-GAMEPAD-R001 | Unit | Exercise the behaviour of: Detect a connected gamepad. | The case passes and the game state matches the row. | `tests/game/input-gamepad/detect.test.ts::detect_a_connected_gamepad` (planned) |
| T-1002 | GAME-INPUT-GAMEPAD-R002 | Unit | Exercise the behaviour of: Map gamepad buttons to actions. | The case passes and the game state matches the row. | `tests/game/input-gamepad/mapping.test.ts::map_gamepad_buttons_to_actions` (planned) |
| T-1003 | GAME-INPUT-GAMEPAD-R003 | Unit | Exercise the behaviour of: Read analog sticks. | The case passes and the game state matches the row. | `tests/game/input-gamepad/analog.test.ts::read_analog_sticks` (planned) |
| T-1004 | GAME-INPUT-GAMEPAD-R004 | Unit | Exercise the behaviour of: Read triggers. | The case passes and the game state matches the row. | `tests/game/input-gamepad/triggers.test.ts::read_triggers` (planned) |
| T-1005 | GAME-INPUT-GAMEPAD-R005 | Unit | Exercise the behaviour of: Trigger vibration. | The case passes and the game state matches the row. | `tests/game/input-gamepad/vibrate.test.ts::trigger_vibration` (planned) |
| T-1006 | GAME-INPUT-GAMEPAD-R006 | Unit | Exercise the behaviour of: Configure gamepad bindings. | The case passes and the game state matches the row. | `tests/game/input-gamepad/configure.test.ts::configure_gamepad_bindings` (planned) |
| T-1007 | GAME-INPUT-GAMEPAD-R007 | Unit | Exercise the behaviour of: Gamepad connection events. | The case passes and the game state matches the row. | `tests/game/input-gamepad/events.test.ts::gamepad_connection_events` (planned) |
| T-1008 | GAME-INPUT-GAMEPAD-R008 | Unit | Exercise the behaviour of: Disable gamepad input. | The case passes and the game state matches the row. | `tests/game/input-gamepad/disable.test.ts::disable_gamepad_input` (planned) |
