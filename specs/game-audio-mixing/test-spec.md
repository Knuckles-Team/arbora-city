# GAME-AUDIO-MIXING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-MIXING-R001 | Unit | Exercise the behaviour of: Mix audio channels. | The case passes and the game state matches the row. | `tests/game/audio-mixing/mix.test.ts::mix_audio_channels` (planned) |
| T-1002 | GAME-AUDIO-MIXING-R002 | Unit | Exercise the behaviour of: Apply volume envelope. | The case passes and the game state matches the row. | `tests/game/audio-mixing/envelope.test.ts::apply_volume_envelope` (planned) |
| T-1003 | GAME-AUDIO-MIXING-R003 | Unit | Exercise the behaviour of: Duck audio. | The case passes and the game state matches the row. | `tests/game/audio-mixing/duck.test.ts::duck_audio` (planned) |
| T-1004 | GAME-AUDIO-MIXING-R004 | Unit | Exercise the behaviour of: Prioritize channels. | The case passes and the game state matches the row. | `tests/game/audio-mixing/priority.test.ts::prioritize_channels` (planned) |
| T-1005 | GAME-AUDIO-MIXING-R005 | Unit | Exercise the behaviour of: Crossfade channels. | The case passes and the game state matches the row. | `tests/game/audio-mixing/crossfade.test.ts::crossfade_channels` (planned) |
