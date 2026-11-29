# GAME-AUDIO-SPATIALIZE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AUDIO-SPATIALIZE-R001` | **Position audio source.** The game positions an audio source in 3D space. Caller chain: `src/game/audio/spatialize/index.ts` -> `src/game/audio/spatialize/position.ts` -> `positionSource()`. Shape: `src/game/audio/spatialize/position.ts` exports `SpatialSource`, `positionSource`, `getSource`, `removeSource`, `getAllSources`; it reuses `getAudioContext` from `src/game/audio/init.ts`. Depends: none. | `tests/game/audio-spatialize/position.test.ts::position_audio_source` (planned, unit): the row holds when this case passes. |
| `GAME-AUDIO-SPATIALIZE-R002` | **Apply distance attenuation.** The game reduces volume based on distance. Caller chain: `src/game/audio/spatialize/index.ts` -> `src/game/audio/spatialize/distance.ts` -> `calculateDistanceAttenuation()`. Shape: `src/game/audio/spatialize/distance.ts` exports `calculateDistanceAttenuation`, `applyDistanceAttenuation`; it reuses `getAudioContext` from `src/game/audio/init.ts`. Depends: none. | `tests/game/audio-spatialize/distance.test.ts::apply_distance_attenuation` (planned, unit): the row holds when this case passes. |
| `GAME-AUDIO-SPATIALIZE-R003` | **Apply Doppler shift.** The game applies Doppler frequency shift to moving sources. Caller chain: `src/game/audio/spatialize/index.ts` -> `src/game/audio/spatialize/doppler.ts` -> `calculateDopplerShift()`. Shape: `src/game/audio/spatialize/doppler.ts` exports `Velocity3D`, `calculateDopplerShift`, `applyDopplerToPanner`, `applyDopplerToSource`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/audio-spatialize/doppler.test.ts::apply_doppler_shift` (planned, unit): the row holds when this case passes. |
