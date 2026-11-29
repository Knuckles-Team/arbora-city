# GAME-AUDIO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-401 | GAME-AUDIO-R001 | Contract | Load the audio init module with a directory containing one audio file. | The buffer pool contains one entry. | `audio.test.ts::audioInit` |
| T-402 | GAME-AUDIO-R002 | Contract | Start the game with the ambience module enabled. | The ambience audio node is active and looping. | `ambient.test.ts::ambiencePlay` |
| T-403 | GAME-AUDIO-R003 | Contract | Trigger a hostile action event. | The gunshot buffer plays once. | `effects.test.ts::gunshot` |
| T-404 | GAME-AUDIO-R004 | Contract | Enter a vehicle with speed value ten. | The engine sound plays with a gain value proportional to the speed. | `vehicle-sound.test.ts::engineSound` |
| T-405 | GAME-AUDIO-R005 | Contract | Enable the mute toggle. | No audio nodes are active. | `mute.test.ts::muteToggle` |
| T-406 | GAME-AUDIO-R001.1 | Contract | Remove one audio file from the asset directory before loading. | The init module logs an error and continues. | `audio.test.ts::missingAsset` |
| T-407 | GAME-AUDIO-R002.1 | Contract | Start the game and measure the time to ambience playback. | The ambience starts within two seconds. | `ambient.test.ts::ambienceTiming` |
| T-408 | GAME-AUDIO-R005.1 | Contract | Toggle mute and measure the time to silence. | All audio stops within one frame. | `mute.test.ts::muteTiming` |

## Negative and boundary cases

- T-402: No audio files exist. The ambience module must not crash.
- T-403: The gunshot sound plays twice in rapid succession. The second play must interrupt the first.
- T-405: Mute is toggled while a sound effect is playing. The sound must stop immediately.

## Quality and release proof

Run `npx vitest run tests/audio.test.ts` on the `tests/` directory.
