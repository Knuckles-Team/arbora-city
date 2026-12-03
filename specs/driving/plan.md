# CITY-DRIVING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One driving step runs after the avatar vehicle step and adds the torque curve, tyre slip, damage, fuel and engine state. Garage, customization, racing, theft and emergency response sit on that step and on the occupancy machine of the avatar.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: the engine keeps no durable state; the save of `CITY-RUNTIME-R003` and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/game/driving/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including a phone browser, with a 4 GB server for sessions
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: `stepDriving` for the player vehicle under 0.5 ms per frame; 10 traffic vehicles in view hold 30 frames per second on the phone profile
- **Constraints**: 20 Hz tick with 3 physics substeps; every random draw is seeded; at most 2000 triangles and 50 particles per vehicle
- **Scale/Scope**: 4 ground types, 3 boats, 3 helicopters, 3 motorcycles, 3 emergency types, 12 garage slots

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`; the game modules read nothing from Arbora.
- R-II The city is a projection of classes: pass. Weapons, vehicles and encounters are catalog entries keyed by class; no row names a connector, product or person.
- R-III Live and demo never mix unlabelled: pass. Encounters carry the play label and no row mixes live and demo data.
- R-IV Generated assets are built, never committed: pass. Meshes come from the kit build and live under `build/`.
- R-V Budgets are gates: pass. Each budget row names its test and the phone profile gate.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every mesh, sound and animation comes from a script in this repository.
- R-VIII Combat is play, never signal: pass. Vehicle contacts damage vehicles only; the one mounted weapon (`CITY-DRIVING-R019.5`) goes through the combat pipeline and its play switch.
- R-IX The city never decides; Arbora authorizes: pass. Purchases, fines and repairs are local game ledger commands; no row writes to Arbora.
- R-X Demo is never a fallback: pass. No row reads a demo source.
- R-XI The simulation is deterministic: pass. Spread, jams, break-in chances and spawns draw from the simulation seed and tick; no row reads a clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/game/vehicles/vehicles/            (existing modules; drive.ts new)
src/game/vehicles/vehicles/boats/
src/game/vehicles/vehicles/helicopters/
src/game/vehicles/vehicles/motorcycles/
src/game/vehicles/garage.ts            (new)
src/game/vehicles/fuel.ts              (new)
src/game/vehicles/visuals.ts           (new)
src/game/vehicles/emergency.ts         (new)
src/game/modes/race.ts                 (new)
src/game/audio/vehicle-sound.ts
tests/game/driving/                    (new)
e2e/driving.browser.ts                 (new)
```

## Phase 0: Research

No unknowns. The constants in the rows are starting defaults and a measurement on the target phone replaces them.

## Phase 1: Design

1. **Owner.** This repository, the driving spec. Base vehicle physics and occupancy belong to the avatar spec; lane flow belongs to the traffic spec.
2. **Cohesion.** Drivetrain, tyres, damage, fuel and the engine machine change together in `src/game/vehicles/vehicles/drive.ts`; garage, racing and emergency response change for other reasons and stay apart.
3. **Dependency direction.** The driving step reads the avatar vehicle step and the profile table; the avatar never reads driving. Emergency response reads the combat law rows; combat never reads driving.
4. **Interface depth.** The public surface is `stepDriving`, `applyVehicleDamage`, `GarageStore`, `RaceMachine` and `stepEmergency`. Callers of `stepDriving`: `src/game/mechanics/update.ts` and the avatar vehicle step.
5. **Special cases.** Every type uses one profile table and one step; boats, helicopters and motorcycles add a step beside it and call the same damage entry.
6. **State.** `EngineMachine` (`R011`, 5 states, 8 edges), `DoorMachine` (`R012.1`), `RaceMachine` (`R006.1`). Occupancy stays with `CITY-AVATAR-R005`.
7. **Environment.** The host sets assists and the default difficulty through `MountOptions` with stated defaults. No environment variable exists.

## Phase 2: Task approach

Profiles, drivetrain and tyres first, then damage, fuel and the engine machine. Then garage, customization and theft. Then racing, traffic reaction and emergency response. Then boats, helicopters and motorcycles. The wiring and proof rows come last in each rollup.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- driving`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The avatar input (`src/game/input/events.ts`) -> `vehicle.step` -> `stepDriving` -> `engineTorque`, `tyreForce`, `applyAids` -> `onCollision` -> `applyVehicleDamage`. The sim worker -> `step` (`src/game/mechanics/update.ts`) -> `stepRace`, `stepEmergency` and `reactToPlayer`.

## Cross-repo seams

none
