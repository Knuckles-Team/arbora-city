# CITY-SHIPBUILD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

A data-driven component catalog and a socket assembly produce one stats record. Everything else (physics, interiors, docking, drones, EVA, rovers) reads that record or the assembled ship.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; saves go through the city save of `CITY-RUNTIME-R003.1`, and Arbora and the engine of record hold every platform fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including the iPhone 14 and Galaxy S20 mobile browsers; a 4 GB server hosts shared worlds
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: assembly of a 20-part ship under 2 ms; ship draw at most 12 calls
- **Constraints**: scout at most 5000 triangles and mothership 50000; at most 8 drones per ship and 64 per world
- **Scale/Scope**: 9 families, 7 presets, 4 size classes

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. No row names a connector; play content is labelled play.
- R-III Live and demo never mix unlabelled: pass. These rows are play content; any live layer is `CITY-UNIVERSE` and `CITY-VOYAGE`.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/`.
- R-V Budgets are gates: pass. Each budget in a row names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, states and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. Weapon and combat-drone rows hold damage data only; the harm action is owned by CITY-COMBAT.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform; the game exposes player actions through `CITY-CONTROL` only.
- R-X Demo is never a fallback: pass. No row substitutes demo data for a failed live read.
- R-XI The simulation is deterministic: pass. Every generator takes a seeded PRNG and every step reads no clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/ship/catalog.ts       (new)
src/engine/ship/assembly.ts      (new)
src/engine/ship/scaleClass.ts    (new)
src/engine/ship/presets.ts       (new)
src/engine/ship/shipStats.ts     (new)
src/engine/ship/cosmetics.ts     (new)
src/engine/ship/shipPhysics.ts   (new)
src/engine/ship/builds.ts        (new)
src/engine/ship/interior.ts      (new)
src/engine/ship/shipRender.ts    (new)
src/engine/ship/docking.ts       (new)
src/engine/ship/drones.ts        (new)
src/engine/ship/eva.ts           (new)
src/engine/ship/rover.ts         (new)
e2e/shipyard.browser.ts          (new)
tests/engine/shipbuild/          (new)
```

## Phase 0: Research

No unknowns. Component stats and class ranges are fixed in the rows; the stats record is the one interface to other domains; interior generation reuses the interior kit and navigation of `CITY-INTERIORS`.

## Phase 1: Design

1. **Owner.** This repository, `src/engine/ship/`; kit models come from `CITY-KIT-R014.6`, road vehicle physics from `CITY-AVATAR-R009`.
2. **Cohesion.** Catalog, sockets and stats change together; cosmetics, rendering and interiors change for other reasons and stay apart.
3. **Dependency direction.** Physics, interiors and rendering read the assembled ship; the assembly reads the catalog; nothing in the catalog imports rendering.
4. **Interface depth.** `assembleShip`, `shipStats`, `shipRegistry`; callers of `shipStats`: `src/engine/travel/journey.ts` and `src/engine/explore/discovery.ts`.
5. **Special cases.** Rovers and drones are assembled through the same socket routine as ships; no branch names a class.
6. **State.** `DockMachine` (R010.2, 6 states), `DroneMachine` (R011.1, 5 states), `AirlockMachine` (R012.3, 4 states); a ship has no lifecycle flag.
7. **Environment.** Class ranges and caps are row constants; no environment variable exists.

## Phase 2: Task approach

Catalog and sockets first, then totals and classes, then the stats record and presets, then physics, builds, interiors and rendering, then docking, drones, EVA and rovers, then wiring.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- shipyard`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The shipyard panel -> `assembleShip` -> `totals`; the sim worker -> the step in `src/engine/core/sim.ts` -> `stepShip` -> `DockMachine.tick`; `shipRegistry.get(id)` -> `ShipStats` for travel and exploration.

## Cross-repo seams

none
