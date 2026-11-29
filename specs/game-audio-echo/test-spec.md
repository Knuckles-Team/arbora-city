# GAME-AUDIO-ECHO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-ECHO-R001 | Unit | Exercise the behaviour of: Define echo types. | The case passes and the game state matches the row. | `tests/game/audio-echo/define.test.ts::define_echo_types` (planned) |
| T-1002 | GAME-AUDIO-ECHO-R002 | Unit | Exercise the behaviour of: Set delay time. | The case passes and the game state matches the row. | `tests/game/audio-echo/delay.test.ts::set_delay_time` (planned) |
| T-1003 | GAME-AUDIO-ECHO-R003 | Unit | Exercise the behaviour of: Set echo repeats. | The case passes and the game state matches the row. | `tests/game/audio-echo/repeats.test.ts::set_echo_repeats` (planned) |
| T-1004 | GAME-AUDIO-ECHO-R004 | Unit | Exercise the behaviour of: Control echo feedback. | The case passes and the game state matches the row. | `tests/game/audio-echo/feedback.test.ts::control_echo_feedback` (planned) |
| T-1005 | GAME-AUDIO-ECHO-R005 | Unit | Exercise the behaviour of: Apply echo to sound. | The case passes and the game state matches the row. | `tests/game/audio-echo/apply.test.ts::apply_echo_to_sound` (planned) |
