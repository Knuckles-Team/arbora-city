# CITY-MULTISCALE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Frames are a small tree of rigid frames with 64-bit positions; ships are frames that carry occupants. Journeys, launch, transfer and landing are analytic functions stepped by the simulation. The renderer picks detail from the active frame.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; saves go through the city save of `CITY-RUNTIME-R003.1`, and Arbora and the engine of record hold every platform fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including the iPhone 14 and Galaxy S20 mobile browsers; a 4 GB server hosts shared worlds
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: frame update for 64 frames and 10 ships under 0.5 ms; planner calls under 0.1 ms
- **Constraints**: physics stays arcade near bodies; no N-body simulation; frame time at most 16.7 ms
- **Scale/Scope**: 7 frames, up to 64 ships active per instance

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. No row names a connector; play content is labelled play.
- R-III Live and demo never mix unlabelled: pass. These rows are play content; any live layer is `CITY-UNIVERSE` and `CITY-VOYAGE`.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/`.
- R-V Budgets are gates: pass. Each budget in a row names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, states and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. No row adds a harm action.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform; the game exposes player actions through `CITY-CONTROL` only.
- R-X Demo is never a fallback: pass. No row substitutes demo data for a failed live read.
- R-XI The simulation is deterministic: pass. Every generator takes a seeded PRNG and every step reads no clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/travel/frames.ts          (new)
src/engine/travel/frameTransition.ts (new)
src/engine/travel/shipFrame.ts       (new)
src/engine/travel/journey.ts         (new)
src/engine/travel/routes.ts          (new)
src/engine/travel/launch.ts          (new)
src/engine/travel/orbit.ts           (new)
src/engine/travel/landing.ts         (new)
src/engine/travel/scalePhysics.ts    (new)
src/engine/travel/multiscaleRender.ts (new)
e2e/travel.browser.ts                (new)
tests/engine/travel/                 (new)
```

## Phase 0: Research

No unknowns. Hohmann transfer, the rocket equation, patched-conic flyby and the stagnation-point heating law are textbook with fixed constants in the rows. A prototype showed 64-bit positions with camera-relative offsets keep a 1 m step exact at Jupiter orbit, and procedural textures of 2K, 1K and 512 generate in about 135 ms.

## Phase 1: Design

1. **Owner.** This repository, `src/engine/travel/`; ship stats are owned by `CITY-SHIPBUILD`, interstellar jumps by `CITY-WARP`.
2. **Cohesion.** Frames and ship frames change together; launch, orbit and landing change together as the analytic flight set; rendering selection changes for another reason.
3. **Dependency direction.** Journeys and flight depend on frames; frames depend on the clock and PRNG; nothing here imports rendering.
4. **Interface depth.** `frameTree` (`update`, `reparent`, `zoomTo`, `snapshot`), `startJourney`, `launchPlan`; callers of `frameTree`: `src/engine/core/sim.ts` and `src/engine/avatar.ts`; callers of `startJourney`: the atlas route command and `src/engine/warp/ftl.ts`.
5. **Special cases.** One handoff routine serves boarding, hatches, doors and landing; no branch names a ship.
6. **State.** `JourneyMachine` (R003.3, 4 states, 3 edges); frames hold no lifecycle flag.
7. **Environment.** The compression steps and the thrust-to-weight limit are constants of the rows; no environment variable exists.

## Phase 2: Task approach

Frames and the ship frame first, then journeys and routes, transitions and render selection, then the analytic flight set, then physics and wiring.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- travel`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The sim worker -> the step in `src/engine/core/sim.ts` -> `frameTree.update` -> `stepJourney`; the avatar mode machine (`src/engine/avatar.ts`) -> `boardShip` -> `frameTree.reparent`; the atlas route command -> `startJourney` -> `launchPlan`, `hohmann`, `land`.

## Cross-repo seams

none
