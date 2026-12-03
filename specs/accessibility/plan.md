# CITY-ACCESS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`src/engine/access/` holds the motion policy, the colour check, captions, ARIA helpers, keyboard regions and settings. Each consumer reads the one settings object that `createCityRuntime` loads. Encodings gain glyph and label fields, so no status depends on colour.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64, `@axe-core/playwright` for the browser scan
- **Storage**: browser `localStorage` key `arbora-city.accessibility`
- **Testing**: Vitest suites under `tests/engine/access/`; Playwright suite `e2e/accessibility.browser.ts`
- **Target Platform**: Evergreen browsers; panels are DOM on the main thread
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: a settings change applies on the next frame
- **Constraints**: reduced motion never changes the simulation; no status by colour alone
- **Scale/Scope**: 11 panels, 8 status swatches, about 30 caption keys

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code.
- R-II The city is a projection of classes: pass. Glyphs and labels attach to encoding states, not names.
- R-III Live and demo never mix unlabelled: pass. The inspector reads provenance aloud.
- R-IV Generated assets are built, never committed: pass. Glyphs are SVG paths in source, not built files.
- R-V Budgets are gates: pass. Glyphs render in the existing label pass.
- R-VI Every lifecycle is an explicit machine: pass. No new lifecycle.
- R-VII Original identity: pass. Glyphs and captions are our own.
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. No row changes the source.
- R-XI The simulation is deterministic: pass. `R001.1` proves equal digests with reduced motion on.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/access/motion.ts      (new)
src/engine/access/colourCheck.ts (new)
src/engine/access/captions.ts, captions.json (new)
src/engine/access/aria.ts        (new)
src/engine/access/keyboard.ts    (new)
src/engine/access/settings.ts    (new)
tests/engine/access/             (new)
e2e/accessibility.browser.ts     (new)
```

## Phase 0: Research

No unknowns. The colour-vision simulations use the published linear transforms for the three dichromacies; the difference threshold of 20 is a starting default that a review with affected viewers replaces.

## Phase 1: Design

1. **Owner.** This repository; `src/engine/access/` owns accessible forms; each consumer keeps its own behaviour.
2. **Cohesion.** Settings and the consumers' switches change together; captions change with the cue table; glyphs change with the encoding channels.
3. **Dependency direction.** Consumers read the settings object; `access/` depends on the cue table and the encoding channels, never the reverse.
4. **Interface depth.** `loadAccessSettings`, `applyAccessSettings`, `motionPolicy`, `postCaption`, `describe` and `focusRegion`. `postCaption` has two call sites: `playCue` and `playUiCue` in `src/engine/audio/cues.ts`; `describe` has many: every panel module.
5. **Special cases.** Every status uses the same `{ colour, glyph, label }` triple; no channel has its own accessible path.
6. **State.** none: settings are values; the caption track is a bounded queue.
7. **Environment.** The reduced-motion source is the media query, the mount option or the stored setting; no environment variable exists.

## Phase 2: Task approach

Settings first, then the motion policy, encodings and the colour check, captions, ARIA text, keyboard reach, wiring and the proof.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- accessibility`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). The browser scan reports zero violations at levels A and AA.

## Production caller chain

`mountCity` -> `createCityRuntime` (`src/engine/core/runtime.ts`) -> `loadAccessSettings` and `applyAccessSettings` (`src/engine/access/settings.ts`) -> the camera rig (`src/engine/avatar/cameraRig.ts`), `renderWeather` (`src/engine/render/weather.ts`), `encode` (`src/engine/core/encoding.ts`), the caption bar and the HUD (`src/engine/core/ui.ts`). `playCue` (`src/engine/audio/cues.ts`) -> `postCaption` (`src/engine/access/captions.ts`).

## Cross-repo seams

none
