# CITY-WARP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One link model covers every way between systems; one drive machine runs every jump; the warp pass and audio read the machine state. Fuel and gates are small modules around the same link model.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; saves go through the city save of `CITY-RUNTIME-R003.1`, and Arbora and the engine of record hold every platform fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including the iPhone 14 and Galaxy S20 mobile browsers; a 4 GB server hosts shared worlds
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: warp pass at most 1.5 ms GPU on the mobile profile; drive and gate machines under 0.1 ms per step
- **Constraints**: one full-screen pass; at most 5 stacked lenses; at most 64 active drones and gates share the world budget on a 4 GB server
- **Scale/Scope**: 4 warp factors, up to 8 links per system, rare gates and wormholes

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. No row names a connector; play content is labelled play.
- R-III Live and demo never mix unlabelled: pass. These rows are play content; any live layer is `CITY-UNIVERSE` and `CITY-VOYAGE`.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/`.
- R-V Budgets are gates: pass. Each budget in a row names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, states and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. No row adds a harm action; the warp pass and drive carry no weapons.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform; the game exposes player actions through `CITY-CONTROL` only.
- R-X Demo is never a fallback: pass. No row substitutes demo data for a failed live read.
- R-XI The simulation is deterministic: pass. Every generator takes a seeded PRNG and every step reads no clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/warp/ftl.ts           (new)
src/engine/warp/ftlDrive.ts      (new)
src/engine/warp/fuel.ts          (new)
src/engine/warp/gates.ts         (new)
src/engine/warp/jumpGates.ts     (new)
src/engine/warp/wormholes.ts     (new)
src/engine/warp/warpPass.ts      (new)
src/engine/warp/warpLens.ts      (new)
src/engine/warp/warpTransition.ts (new)
src/engine/warp/warpSettings.ts  (new)
src/engine/warp/warpAudio.ts     (new)
e2e/warp.browser.ts              (new)
tests/engine/warp/               (new)
```

## Phase 0: Research

No unknowns. Streak length is interpolated on a log curve through three fixed points, the jump time and fuel formulas are given in the rows, and lensing is a bounded ray-bending term.

## Phase 1: Design

1. **Owner.** This repository, `src/engine/warp/`; links come from `CITY-COSMOS-R013.2`, ship stats from `CITY-SHIPBUILD-R009.8`.
2. **Cohesion.** The link model, drive machine and fuel change together; the pass, transitions and audio change together as presentation.
3. **Dependency direction.** Presentation reads the drive state; the drive reads links and stats; the drive never imports presentation.
4. **Interface depth.** `plotFtl`, `FtlDriveMachine`, `useGate`, `placeJumpGate`; callers of `FtlDriveMachine`: `src/engine/core/sim.ts` and `src/engine/warp/gates.ts`.
5. **Special cases.** Gates, jump gates and wormholes are `FtlLink` kinds that share one transit routine; no branch names a link.
6. **State.** `FtlDriveMachine` (R007.4, 5 states), `JumpGateMachine` (R010.2, 5 states), `WormholeMachine` (R011.3, 4 states).
7. **Environment.** Warp factors, tolls and rates are row constants; the effects setting is a player setting with a default; no environment variable exists.

## Phase 2: Task approach

Link model and drive first, then fuel, then gates, jump gates and wormholes, then the warp pass, transitions, audio and settings, then wiring.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- warp`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The sim worker -> the step in `src/engine/core/sim.ts` -> `FtlDriveMachine.tick` -> `stepFuel`; the render host -> `warpPass.update` and `warpAudio.update`; the atlas route command -> `plotFtl`.

## Cross-repo seams

none
