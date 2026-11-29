# GAME-SETTINGS-AUDIO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SETTINGS-AUDIO-R001 | Unit | Exercise the behaviour of: Set master volume. | The case passes and the game state matches the row. | `tests/game/settings-audio/index.test.ts::set_master_volume` (planned) |
| T-1002 | GAME-SETTINGS-AUDIO-R002 | Unit | Exercise the behaviour of: Set music volume. | The case passes and the game state matches the row. | `tests/game/settings-audio/music.test.ts::set_music_volume` (planned) |
| T-1003 | GAME-SETTINGS-AUDIO-R003 | Unit | Exercise the behaviour of: Set SFX volume. | The case passes and the game state matches the row. | `tests/game/settings-audio/sfx.test.ts::set_sfx_volume` (planned) |
| T-1004 | GAME-SETTINGS-AUDIO-R004 | Unit | Exercise the behaviour of: Set voice volume. | The case passes and the game state matches the row. | `tests/game/settings-audio/voice.test.ts::set_voice_volume` (planned) |
| T-1005 | GAME-SETTINGS-AUDIO-R005 | Unit | Exercise the behaviour of: Toggle audio mute. | The case passes and the game state matches the row. | `tests/game/settings-audio/mute.test.ts::toggle_audio_mute` (planned) |
| T-1006 | GAME-SETTINGS-AUDIO-R006 | Unit | Exercise the behaviour of: Save audio settings. | The case passes and the game state matches the row. | `tests/game/settings-audio/save.test.ts::save_audio_settings` (planned) |
| T-1007 | GAME-SETTINGS-AUDIO-R007 | Unit | Exercise the behaviour of: Load audio settings. | The case passes and the game state matches the row. | `tests/game/settings-audio/load.test.ts::load_audio_settings` (planned) |
| T-1008 | GAME-SETTINGS-AUDIO-R008 | Unit | Exercise the behaviour of: Apply audio preset. | The case passes and the game state matches the row. | `tests/game/settings-audio/preset.test.ts::apply_audio_preset` (planned) |
