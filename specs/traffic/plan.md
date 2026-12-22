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
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. The demo timetable runs only under the demo source.
- R-XI The simulation is deterministic: pass. Crowds sort neighbours by distance, then id; schedules are seeded.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/game/city/city/traffic/generate.ts           (kept)
src/game/city/city/traffic/reroute.ts            (new)
src/engine/core/roadClass.ts      (moved)
src/engine/core/network.ts        (moved)
src/engine/core/junctions.ts      (new)
src/engine/core/interchanges.ts   (new)
src/engine/core/junctionControl.ts (new)
src/engine/core/traffic.ts        (moved)
src/engine/core/transit.ts        (new)
src/engine/core/navmesh.ts        (new)
src/engine/core/hierRoute.ts      (new)
src/engine/core/crowd.ts          (new)
src/engine/nav/types.ts           (new: NAV_CONFIG and our nav types)
src/engine/nav/recast/            (new: tiles, navWorld, query and crowd adapters; the only importer of recast-navigation)
src/engine/core/citizenSchedule.ts (new)
e2e/crowd.browser.ts              (new)
tests/engine/traffic/             (new)
```

## Phase 0: Research

No unknowns. The car-following constants follow a standard intelligent driver model. Crowd avoidance uses reciprocal velocity obstacles, and routing uses A* on a two-level graph; both are textbook methods with fixed constants in the rows.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Class table, geometry and control change together; flow and transit change with the class table only.
3. **Dependency direction.** Flow depends on the network; the network depends on the class table.
4. **Interface depth.** `buildRoadNetwork`, `stepTraffic`, `planTrip`, `hierRoute.find` and `stepCrowd`. Callers: `deriveCity` and `step`; `hierRoute.find` has two call sites: `planTrip` and the mission route of `CITY-CONTROL-R003.1`.
5. **Special cases.** Every class uses the same junction builder and flow rule.
6. **State.** `CitizenScheduleMachine` (`R008.4`, 5 states, 6 edges). Vehicles have no lifecycle beyond spawn and sink; occupancy is `CITY-AVATAR-R005`.
7. **Environment.** The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

### Planet tiles

`src/engine/core/fieldNav.ts` (new) turns the brick surface into the input of the existing tile builder, one layer for each open space above another. It implements `CITY-TRAFFIC-R011`. The tile world, the route search and the crowd stay as they are.

## Phase 2: Task approach

Class table first, then assignment, junctions, interchanges, control, flow and transit. Then the navmesh, hierarchical routing, crowds and schedules.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- crowd`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`deriveCity` -> `buildRoadNetwork` -> `assignRoadClasses`, `buildJunction`, `gradeSeparate`, `controlFor`. The sim worker -> `step` (`src/engine/runtime/step.ts`) -> `stepTraffic`; `applyEvent` -> `schedule.send` -> `planTrip` -> `hierRoute.find` -> `stepCrowd`. `genQueue` -> `buildNavmesh`.

## Cross-repo seams

none
