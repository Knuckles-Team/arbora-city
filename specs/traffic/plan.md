# CITY-TRAFFIC — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One class table drives geometry, control and flow. The flow step runs each frame; trip planning runs when a citizen starts a trip.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: `stepTraffic` for 400 vehicles under 1 ms per frame
- **Constraints**: no displacement above speed times tick
- **Scale/Scope**: 12 classes, up to 400 vehicles

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.

## Project Structure

```text
src/engine/core/roadClass.ts      (moved)
src/engine/core/network.ts        (moved)
src/engine/core/junctions.ts      (new)
src/engine/core/interchanges.ts   (new)
src/engine/core/junctionControl.ts (new)
src/engine/core/traffic.ts        (moved)
src/engine/core/transit.ts        (new)
tests/engine/traffic/             (new)
```

## Phase 0: Research

No unknowns. The car-following constants follow a standard intelligent driver model.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Class table, geometry and control change together; flow and transit change with the class table only.
3. **Dependency direction.** Flow depends on the network; the network depends on the class table.
4. **Interface depth.** `buildRoadNetwork`, `stepTraffic` and `planTrip`. Callers: `deriveCity` and the frame loop.
5. **Special cases.** Every class uses the same junction builder and flow rule.
6. **State.** none: vehicles have no lifecycle beyond spawn and sink; occupancy is `CITY-AVATAR-R005`.
7. **Environment.** Environment. The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Class table first, then assignment, junctions, interchanges, control, flow and transit.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`deriveCity` -> `buildRoadNetwork` -> `assignRoadClasses`, `buildJunction`, `gradeSeparate`, `controlFor`. Frame loop -> `stepTraffic` -> `planTrip`.

## Cross-repo seams

none

