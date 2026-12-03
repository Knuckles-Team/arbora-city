# CITY-CAPTURE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`src/engine/capture/` holds the badge burner and the luminance grid. Photo mode is owned by `CITY-RENDER-R003`. `e2e/capture/` holds the capture harness and the compare. Reference cameras live in `e2e/cameras.json`. Approved luminance grids live in `e2e/goldens/approved.json`. No PNG is committed; capture PNGs are CI artifacts.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: the only tracked data is `e2e/goldens/approved.json`; captures are written to `build/captures/`
- **Testing**: Vitest suites under `tests/engine/capture/`; Playwright suites `e2e/capture/*.browser.ts`
- **Target Platform**: CI GPU runner for capture; evergreen browsers for the badge
- **Project Type**: library feature inside the one npm package, plus CI harness
- **Performance Goals**: each capture finishes within 10 s
- **Constraints**: capture uses the embed renderer path; a software adapter replaces a missing GPU
- **Scale/Scope**: 4 cameras, 2 times, 8 captures, one 64 by 36 grid each

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code.
- R-II The city is a projection of classes: pass. No row adds a city form.
- R-III Live and demo never mix unlabelled: pass. `CITY-CAPTURE-R004.2` burns the badge for simulated captures only.
- R-IV Generated assets are built, never committed: pass. Only the grid file is tracked; PNGs are CI artifacts.
- R-V Budgets are gates: pass. No row touches a budget; each capture has a 10 s limit.
- R-VI Every lifecycle is an explicit machine: pass. No row adds a lifecycle; photo mode is `CITY-RENDER-R003.1`.
- R-VII Original identity: pass. The badge uses the kit font.
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. The badge marks the demo source and is never a fallback.
- R-XI The simulation is deterministic: pass. Capture runs at a fixed seed and clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/capture/badge.ts       (new)
src/engine/capture/lumaGrid.ts    (new)
e2e/cameras.json                  (new)
e2e/capture/browser.ts            (new)
e2e/capture/compare.ts            (new)
e2e/capture/golden.browser.ts     (new)
e2e/capture/badge.browser.ts      (new)
e2e/goldens/approved.json         (new)
tests/engine/capture/             (new)
```

## Phase 0: Research

No unknowns. A luminance grid with area averaging and two thresholds replaces pixel diff, because a committed PNG breaks rule R-IV and a pixel diff is brittle across adapters.

## Phase 1: Design

1. **Owner.** This repository; the capture module and the CI harness.
2. **Cohesion.** The grid, the compare and the approved file change together; the badge changes with the capture paths.
3. **Dependency direction.** The harness and the compare depend on `lumaGrid`; `src/engine/capture/` depends on the renderer, never the reverse.
4. **Interface depth.** `lumaGrid`, `compareGoldens` and `burnBadge`. `lumaGrid` has two call sites: `e2e/capture/compare.ts` and `tests/engine/capture/lumaGrid.test.ts`. `burnBadge` has two call sites: `src/engine/render/photo.ts` and `e2e/capture/browser.ts`.
5. **Special cases.** Photo mode and golden capture share one badge rule and one renderer path.
6. **State.** none: photo mode and its machine are `CITY-RENDER-R003.1`.
7. **Environment.** The seed and the cameras file are inputs of the harness. No environment variable exists.

## Phase 2: Task approach

Grid first, then the cameras and the harness, then the compare and the approved file. Then the badge and the CI wiring.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors), `pnpm test -- tests/engine/capture`, `pnpm run test:golden`, `pnpm run build`, `pipelines-hook spec-standard`. Thresholds: mean cell difference at most 25.5 and max cell difference at most 96. Grid: 64 by 36 bytes.

## Production caller chain

CI job `golden` -> `pnpm run test:golden` -> `e2e/capture/browser.ts` -> `mountCity` -> `burnBadge` -> `e2e/capture/compare.ts` -> `lumaGrid`. The photo path: key `P` -> `src/engine/core/actions.ts` -> `capturePhoto` (`CITY-RENDER-R003.2`) -> `burnBadge`.

## Cross-repo seams

none
