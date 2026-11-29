# GAME-AUDIO-PAUSE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AUDIO-PAUSE-R001` | **Pause all audio.** The game pauses all audio output. Caller chain: `src/game/audio/index.ts` -> `src/game/audio/pause/pause.ts` -> `pauseAllAudio()`. Shape: `src/game/audio/pause/pause.ts` exports `pauseAllAudio`, `isAllPaused`, `pauseNode`, `pauseState`; it reuses `getAudioContext` from `src/game/audio/init.ts`. Depends: none. | `tests/game/audio-pause/test-001.test.ts::T-1001: pauseAllAudio should return error when audio not initialized` (unit): the row holds when this case passes. |
| `GAME-AUDIO-PAUSE-R002` | **Resume all audio.** The game resumes all paused audio. Caller chain: `src/game/audio/index.ts` -> `src/game/audio/pause/resume.ts` -> `resumeAllAudio()`. Shape: `src/game/audio/pause/resume.ts` exports `resumeAllAudio`, `resumeNode`; it reuses `getAudioContext` from `src/game/audio/init.ts`. Depends: GAME-AUDIO-PAUSE-R001. | `tests/game/audio-pause/test-002.test.ts::T-1002: resumeAllAudio should return ok true` (unit): the row holds when this case passes. |
| `GAME-AUDIO-PAUSE-R003` | **Track pause state.** The game tracks the current audio pause state. Caller chain: `src/game/audio/index.ts` -> `src/game/audio/pause/state.ts` -> `getPauseState()`. Shape: `src/game/audio/pause/state.ts` exports `getPauseState`, `setPauseState`, `togglePauseState`, `isNodePaused`, `markNodePaused`; it reuses `pauseState` from `src/game/audio/pause/pause.ts`. Depends: GAME-AUDIO-PAUSE-R001. | `tests/game/audio-pause/test-003.test.ts::T-1003: getPauseState should return the current pause state` (unit): the row holds when this case passes. |
