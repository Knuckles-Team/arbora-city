# GAME-AUDIO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-R001 | Contract | Exercise the behaviour of: Audio initialization. | The case passes and the game state matches the row. | `audio.test.ts::audioInit` |
| T-1002 | GAME-AUDIO-R001.1 | Contract | Exercise the behaviour of: Missing assets. | The case passes and the game state matches the row. | `audio.test.ts::missingAsset` |
| T-1003 | GAME-AUDIO-R002 | Contract | Exercise the behaviour of: Ambient track. | The case passes and the game state matches the row. | `ambient.test.ts::ambiencePlay` |
| T-1004 | GAME-AUDIO-R002.1 | Contract | Exercise the behaviour of: Ambience start time. | The case passes and the game state matches the row. | `ambient.test.ts::ambienceTiming` |
| T-1005 | GAME-AUDIO-R003 | Contract | Exercise the behaviour of: Gunshot sound. | The case passes and the game state matches the row. | `effects.test.ts::gunshot` |
| T-1006 | GAME-AUDIO-R004 | Contract | Exercise the behaviour of: Engine sound. | The case passes and the game state matches the row. | `vehicle-sound.test.ts::engineSound` |
| T-1007 | GAME-AUDIO-R005 | Contract | Exercise the behaviour of: Mute toggle. | The case passes and the game state matches the row. | `mute.test.ts::muteToggle` |
| T-1008 | GAME-AUDIO-R005.1 | Contract | Exercise the behaviour of: Mute response time. | The case passes and the game state matches the row. | `mute.test.ts::muteTiming` |
