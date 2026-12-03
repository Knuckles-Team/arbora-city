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
- R-VIII No combat: pass. Collisions are cosmetic; no vehicle or person has health.
- R-IX The city never decides; Arbora authorizes: pass. Presence is the only write, through `CITY-SOURCE-R007`.
- R-X Demo is never a fallback: pass. Remote avatars come only from the live presence read.
- R-XI The simulation is deterministic: pass. Physics runs inside `step` with plain numbers; replay covers it.

## Project Structure

```text
src/engine/avatar/mode.ts           (new)
src/engine/avatar/controller.ts     (kept work in progress)
src/engine/avatar/cameraRig.ts      (new)
src/engine/avatar/walkController.ts (kept work in progress)
src/engine/avatar/vehiclePhysics.ts (kept work in progress)
src/engine/avatar/occupancy.ts      (new)
src/engine/avatar/inputSystem.ts    (kept work in progress)
src/engine/avatar/bindings.ts, bindings.json (new)
src/engine/avatar/remote.ts         (new)
src/engine/avatar/cameras/planning.ts, street.ts, chase.ts, cinematic.ts (new)
src/engine/physics/world.ts         (new)
src/engine/physics/capsule.ts       (new)
src/engine/physics/wheeled.ts       (new)
src/engine/physics/boat.ts          (new)
src/engine/physics/flight.ts        (new)
src/engine/physics/triggers.ts      (new)
tests/engine/physics/               (new)
e2e/physics.browser.ts, e2e/camera.browser.ts, e2e/presence.browser.ts (new)
tests/engine/avatar/                (new)
```

## Phase 0: Research

One unknown was resolved in [research.md](research.md): a bounded kinematic solver of our own instead of a general rigid-body engine compiled to WebAssembly.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Mode, camera and controllers change together; input changes with bindings.
3. **Dependency direction.** Controllers depend on input and terrain queries; nothing depends on controllers but the runtime.
4. **Interface depth.** `avatar.send(event)` and `CityHandle.dispatch`. Callers: input and hosts. `world.raycast` has three call sites: `moveCapsule`, `stepWheeled` and the street camera's sphere cast.
5. **Special cases.** Every vehicle kind uses one physics step with a profile table; the medium picks one of three solvers (wheeled, hull, flight).
6. **State.** `AvatarModeMachine` (`R001`), `VehicleOccupancyMachine` (`R005`) and `CinematicMachine` (`R010.4`).
7. **Environment.** Bindings persist in `localStorage` key `arbora-city.bindings`. No environment variable exists.

## Phase 2: Task approach

Make the kept modules type-check, then the mode machine, camera, walking, vehicles, occupancy, input, actions and presence. Then the collision world and capsule, the vehicle solvers, triggers and their wiring; camera modes; bindings and pointer lock; remote avatars last.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- physics camera presence`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

Input -> `inputSystem.poll` -> `avatar.send` -> `transition` -> `cameraRig.tweenTo`. The sim worker -> `step` (`src/engine/runtime/step.ts`) -> `walkController.step` -> `moveCapsule`, or `vehicle.step` -> `stepWheeled`, `stepHull`, `stepPlane` or `stepHeli` -> `triggers.test` -> `onTrigger`. The render loop -> `cameraRig.update`. `presenceLoop` -> `source.heartbeat` and `source.presence` -> `applyPresence`.

## Planetary settlement walking

The planetary preview derives local wall colliders and a street-facing civic entrance from the saved settlement layout. The camera approaches the walking pose inside the existing body-fixed scene. Walking samples the same ground height as the streets, preserves metre units, and collides with the rendered wall shapes. Passing through the civic doorway changes the location label and keeps the exterior and interior in one scene. Manual movement, look, and atlas zoom are available through native browser inputs. The saved pose can restore within the same named development instance.

## Cross-repo seams

- `ARBORA-OPS-R915.1` and `ARBORA-OPS-R915.2` provide the heartbeat that `R008` sends through `CITY-SOURCE-R007`, and the activity fields and `self` mark that `R011` reads through `CITY-SOURCE-R007.1`. Contract: [contracts/presence.md](contracts/presence.md).

