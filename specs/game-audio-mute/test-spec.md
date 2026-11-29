# GAME-AUDIO-MUTE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-MUTE-R001 | Unit | Exercise the behaviour of: Toggle audio mute. | The case passes and the game state matches the row. | `tests/game/audio-mute/toggle.test.ts::toggle_audio_mute` (planned) |
| T-1002 | GAME-AUDIO-MUTE-R002 | Unit | Exercise the behaviour of: Persist mute state. | The case passes and the game state matches the row. | `tests/game/audio-mute/persist.test.ts::persist_mute_state` (planned) |
| T-1003 | GAME-AUDIO-MUTE-R003 | Unit | Exercise the behaviour of: Show mute indicator. | The case passes and the game state matches the row. | `tests/game/audio-mute/indicator.test.ts::show_mute_indicator` (planned) |
