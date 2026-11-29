# GAME-AUDIO-PAUSE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-PAUSE-R001 | Unit | Exercise the behaviour of: Pause all audio. | The case passes and the game state matches the row. | `tests/game/audio-pause/test-001.test.ts::T-1001: pauseAllAudio should return error when audio not initialized` |
| T-1002 | GAME-AUDIO-PAUSE-R002 | Unit | Exercise the behaviour of: Resume all audio. | The case passes and the game state matches the row. | `tests/game/audio-pause/test-002.test.ts::T-1002: resumeAllAudio should return ok true` |
| T-1003 | GAME-AUDIO-PAUSE-R003 | Unit | Exercise the behaviour of: Track pause state. | The case passes and the game state matches the row. | `tests/game/audio-pause/test-003.test.ts::T-1003: getPauseState should return the current pause state` |
