# GAME-NETWORKING-VOICE-ACT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-VOICE-ACT-R001 | Unit | Exercise the behaviour of: Set activation type. | The case passes and the game state matches the row. | `tests/game/net-voice-activation/type.test.ts::set_activation_type` (planned) |
| T-1002 | GAME-NETWORKING-VOICE-ACT-R002 | Unit | Exercise the behaviour of: Set activation threshold. | The case passes and the game state matches the row. | `tests/game/net-voice-activation/threshold.test.ts::set_activation_threshold` (planned) |
| T-1003 | GAME-NETWORKING-VOICE-ACT-R003 | Unit | Exercise the behaviour of: Toggle voice activation. | The case passes and the game state matches the row. | `tests/game/net-voice-activation/toggle.test.ts::toggle_voice_activation` (planned) |
