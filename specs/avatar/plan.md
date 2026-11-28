# CITY-AVATAR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One controller owns the mode machine and hands frames to the walker or the active vehicle. Input maps to one `InputState`.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: controller step under 0.3 ms per frame
- **Constraints**: data-driven vehicles are never controlled
- **Scale/Scope**: 5 modes, 19 vehicle kinds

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
src/engine/avatar/mode.ts           (new)
src/engine/avatar/controller.ts     (kept work in progress)
src/engine/avatar/cameraRig.ts      (new)
src/engine/avatar/walkController.ts (kept work in progress)
src/engine/avatar/vehiclePhysics.ts (kept work in progress)
src/engine/avatar/occupancy.ts      (new)
src/engine/avatar/inputSystem.ts    (kept work in progress)
tests/engine/avatar/                (new)
```

## Phase 0: Research

No unknowns.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Mode, camera and controllers change together; input changes with bindings.
3. **Dependency direction.** Controllers depend on input and terrain queries; nothing depends on controllers but the runtime.
4. **Interface depth.** `avatar.send(event)` and `CityHandle.dispatch`. Callers: input and hosts.
5. **Special cases.** Every vehicle kind uses one physics step with a profile table.
6. **State.** `AvatarModeMachine` (`R001`) and `VehicleOccupancyMachine` (`R005`).
7. **Environment.** Environment. Bindings persist in `localStorage` key `arbora-city.bindings`. No environment variable exists.

## Phase 2: Task approach

Make the kept modules type-check, then the mode machine, camera, walking, vehicles, occupancy, input, actions and presence.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

Input -> `inputSystem.poll` -> `avatar.send` -> `transition` -> `cameraRig.tweenTo`; frame loop -> `walkController.step` or `vehicle.step`; `presenceLoop` -> `source.heartbeat`.

## Cross-repo seams

- `ARBORA-OPS-R915.1` provides the heartbeat that `R008` sends through `CITY-SOURCE-R007`. Contract: [contracts/presence.md](contracts/presence.md).

