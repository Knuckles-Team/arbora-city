# CITY-AUDIO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`engine.ts` owns one context and four buses. `synth.ts` builds every sound from a patch. Each frame, `frameAudio` moves the listener and updates beds and engines; each event plays its cue. Captions get the cue key from the same call.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: the browser Web Audio API; dev: `vitest` 5 with a Web Audio stub, `@playwright/test` 1.64
- **Storage**: browser `localStorage` key `arbora-city.audio`
- **Testing**: Vitest suites under `tests/engine/audio/`; Playwright suite `e2e/audio.browser.ts`
- **Target Platform**: Evergreen browsers; audio runs on the main thread
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: `frameAudio` under 0.3 ms per frame; 24 spatial voices
- **Constraints**: no context before a gesture; no recorded audio file
- **Scale/Scope**: 7 district categories, 4 periods, 5 engine classes, about 20 cues

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code.
- R-II The city is a projection of classes: pass. Beds follow the catalog district, never a connector name.
- R-III Live and demo never mix unlabelled: pass. Cues follow the events of the active source.
- R-IV Generated assets are built, never committed: pass. Sounds are synthesized; no file exists.
- R-V Budgets are gates: pass. The voice cap is tested.
- R-VI Every lifecycle is an explicit machine: pass. Audio has no lifecycle beyond the context state the browser owns.
- R-VII Original identity: pass. Every patch is our own.
- R-VIII Combat is play, never signal: pass. No cue represents harm.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. No row changes the source.
- R-XI The simulation is deterministic: pass. Audio reads the snapshot and never writes the state.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/audio/engine.ts   (new)
src/engine/audio/spatial.ts  (new)
src/engine/audio/beds.json, beds.ts (new)
src/engine/audio/engines.ts  (new)
src/engine/audio/cues.json, cues.ts (new)
src/engine/audio/patches.json, synth.ts (new)
src/engine/audio/mixer.ts, echo.ts, spatial.ts, ambientEvents.ts (new)
src/engine/audio/footsteps.ts, hitsounds.ts, impacts.ts, music.ts, vehicleSound.ts (new)
src/game/audio/                (kept: init, ambient, effects, mute, pause, reverb, routing, occlusion)
tests/engine/audio/          (new)
e2e/audio.browser.ts         (new)
```

## Phase 0: Research

No unknowns. Web Audio synthesis covers wind, hum, engines and sirens with oscillators, noise and filters, so no sample library is needed. The bed table, frequencies and the voice cap are starting defaults; a listening test on the reference laptop replaces them.

## Phase 1: Design

1. **Owner.** This repository; `src/engine/audio/` owns every sound.
2. **Cohesion.** Patches and the synth change together; beds change with the catalog districts; cues change with the event kinds.
3. **Dependency direction.** Audio depends on the clock state, the snapshot and the event stream; nothing depends on audio but the runtime.
4. **Interface depth.** `startAudio`, `frameAudio`, `playCue`, `playUiCue` and `setBusVolume`. `playCue` has two call sites: `src/engine/core/events.ts` and `src/engine/control/alertLevel.ts`; `playUiCue` has four: the control, mission, photo and save modules.
5. **Special cases.** Every sound is one patch through one synth; no cue has its own playback path.
6. **State.** none: the context state is the browser's; settings, mute and pause flags are values, not a lifecycle, and the mixer's ducking is a pure function of the voices playing.
7. **Environment.** Settings persist in `localStorage`; no environment variable exists.

### Land sound

`src/engine/audio/biomeBeds.ts` (new), `waterSound.ts`, `spaceReverb.ts` and `landEvents.ts` beside it implement `CITY-AUDIO-R020`. They read the biome, the survey, the underground query and the ecology, and they play patches through the one synth and mixer.

## Phase 2: Task approach

Engine and synth first, then spatial voices, beds, engines, cues, interface cues, wiring and the proof. Then the kept game module (patch pool, ambient, mute, pause, groups, reverb, occlusion), the mixer, echo, Doppler, ambient events, footsteps, impacts, hit sounds, music and vehicle sound.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- audio`, `pipelines-hook spec-standard`, and the CI job `audio-files-untracked`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`createCityRuntime` (`src/engine/core/runtime.ts`) -> the gesture listener -> `startAudio` (`src/engine/audio/engine.ts`). The frame loop -> `frameAudio` -> `updateListener`, `updateBeds`, `updateEngines`. `pollEvents` -> `applyEvent` (`src/engine/core/events.ts`) -> `playCue` (`src/engine/audio/cues.ts`) -> `buildPatch` (`src/engine/audio/synth.ts`).

## Cross-repo seams

none
