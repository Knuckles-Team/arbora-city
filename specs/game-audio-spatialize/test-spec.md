# GAME-AUDIO-SPATIALIZE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-SPATIALIZE-R001 | Unit | Exercise the behaviour of: Position audio source. | The case passes and the game state matches the row. | `tests/game/audio-spatialize/position.test.ts::position_audio_source` (planned) |
| T-1002 | GAME-AUDIO-SPATIALIZE-R002 | Unit | Exercise the behaviour of: Apply distance attenuation. | The case passes and the game state matches the row. | `tests/game/audio-spatialize/distance.test.ts::apply_distance_attenuation` (planned) |
| T-1003 | GAME-AUDIO-SPATIALIZE-R003 | Unit | Exercise the behaviour of: Apply Doppler shift. | The case passes and the game state matches the row. | `tests/game/audio-spatialize/doppler.test.ts::apply_doppler_shift` (planned) |
