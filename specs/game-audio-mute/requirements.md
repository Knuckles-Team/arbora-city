# GAME-AUDIO-MUTE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AUDIO-MUTE-R001` | **Toggle audio mute.** The game toggles the audio mute state. Caller chain: `src/game/audio/mute/index.ts` -> `src/game/audio/mute/toggle.ts` -> `toggle()`. Shape: `src/game/audio/mute/toggle.ts` exports `toggle`, `set`, `get`; it reuses `setMute` from `src/game/audio/mute.ts`. Depends: none. | `tests/game/audio-mute/toggle.test.ts::toggle_audio_mute` (planned, unit): the row holds when this case passes. |
| `GAME-AUDIO-MUTE-R002` | **Persist mute state.** The game persists the mute state across sessions. Caller chain: `src/game/audio/mute/index.ts` -> `src/game/audio/mute/persist.ts` -> `persistMute()`. Shape: `src/game/audio/mute/persist.ts` exports `persistMute`, `loadPersistedMute`, `clearPersistedMute`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/audio-mute/persist.test.ts::persist_mute_state` (planned, unit): the row holds when this case passes. |
| `GAME-AUDIO-MUTE-R003` | **Show mute indicator.** The game shows a mute indicator on the HUD. Caller chain: `src/game/audio/mute/index.ts` -> `src/game/audio/mute/indicator.ts` -> `updateIndicator()`. Shape: `src/game/audio/mute/indicator.ts` exports `MuteIndicatorState`, `updateIndicator`, `showIndicator`, `hideIndicator`, `getIndicatorState`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/audio-mute/indicator.test.ts::show_mute_indicator` (planned, unit): the row holds when this case passes. |
