# GAME-UI-SETTINGS-AUDIO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-UI-SETTINGS-AUDIO-R001 | Unit | Exercise the behaviour of: Set master volume. | The case passes and the game state matches the row. | `tests/game/ui-settings-audio/index.test.ts::set_master_volume` (planned) |
| T-1002 | GAME-UI-SETTINGS-AUDIO-R002 | Unit | Exercise the behaviour of: Set music volume. | The case passes and the game state matches the row. | `tests/game/ui-settings-audio/index.test.ts::set_music_volume` (planned) |
| T-1003 | GAME-UI-SETTINGS-AUDIO-R003 | Unit | Exercise the behaviour of: Set SFX volume. | The case passes and the game state matches the row. | `tests/game/ui-settings-audio/index.test.ts::set_sfx_volume` (planned) |
| T-1004 | GAME-UI-SETTINGS-AUDIO-R004 | Unit | Exercise the behaviour of: Test audio channel. | The case passes and the game state matches the row. | `tests/game/ui-settings-audio/index.test.ts::test_audio_channel` (planned) |
| T-1005 | GAME-UI-SETTINGS-AUDIO-R005 | Unit | Exercise the behaviour of: Save audio settings. | The case passes and the game state matches the row. | `tests/game/ui-settings-audio/index.test.ts::save_audio_settings` (planned) |
