# CITY-RUNTIME — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`createCityRuntime` starts one simulation worker and one render host. The worker steps a pure `step` function at 20 Hz and publishes snapshots in one fixed layout. The render host draws in a worker on an offscreen canvas, or on the main thread, and interpolates each frame. The worker logs every command at its applied tick and posts digests, so `replay` reproduces any run. Saves serialize the demo state or reload a live city from platform facts. Save slots, backups and checkpoints live in IndexedDB and reuse the save text of `R003`. One session machine and the time controllers sit beside the clock.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: browser `localStorage` keys `arbora-city.save.demo` and `arbora-city.save.live`; no platform storage of its own
- **Testing**: Vitest suites under `tests/engine/runtime/`; Playwright suites `e2e/runtime.browser.ts`, `e2e/replay.browser.ts`, `e2e/save.browser.ts`
- **Target Platform**: Evergreen browsers with module workers; shared memory only on cross-origin isolated pages
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: one `step` under 10 ms on the integrated-graphics reference; snapshot write under 1 ms for 16384 slots
- **Constraints**: no clock or unseeded random value inside a step; no main-thread step
- **Scale/Scope**: 16384 moving entities; 20 Hz; a 6000-tick replay ring

## Constitution Check

- R-I The engine shows; the host fetches: pass. The worker holds no transport; the main thread forwards event batches.
- R-II The city is a projection of classes: pass. The runtime moves entities and names no connector.
- R-III Live and demo never mix unlabelled: pass. A save records its mode, and a live load uses live facts only.
- R-IV Generated assets are built, never committed: pass. No asset is added.
- R-V Budgets are gates: pass. Tick count and interpolation bounds have browser tests.
- R-VI Every lifecycle is an explicit machine: pass. `RenderHostMachine` and `CityClockMachine` have edge tests.
- R-VII Original identity: pass. No asset is added.
- R-VIII Combat is play, never signal: pass. No action harms an entity.
- R-IX The city never decides; Arbora authorizes: pass. The runtime adds no write to the platform.
- R-X Demo is never a fallback: pass. A live load that fails degrades through `CITY-SOURCE-R003`.
- R-XI The simulation is deterministic: pass. `R002.1` and `R002.2` enforce it.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/runtime/constants.ts    (new)
src/engine/runtime/messages.ts     (new)
src/engine/runtime/sim.worker.ts   (new)
src/engine/runtime/simClient.ts    (new)
src/engine/runtime/step.ts         (new)
src/engine/runtime/snapshot.ts     (new)
src/engine/runtime/transport.ts    (new)
src/engine/runtime/worldSync.ts   (R002.5)
src/engine/runtime/renderHost.ts   (new)
src/engine/runtime/render.worker.ts (new)
src/engine/runtime/inputLog.ts     (new)
src/engine/runtime/digest.ts       (new)
src/engine/runtime/replay.ts       (new)
src/engine/runtime/clock.ts        (new)
src/engine/runtime/bugReport.ts    (new)
src/engine/runtime/save.ts         (new)
scripts/replay.mjs                 (new)
tests/engine/runtime/              (new)
e2e/runtime.browser.ts, e2e/replay.browser.ts, e2e/save.browser.ts (new)
src/engine/runtime/slots.ts       (new)
src/engine/runtime/migrate.ts     (new)
src/engine/runtime/backup.ts      (new)
src/engine/runtime/checkpoint.ts  (new)
src/engine/runtime/seal.ts        (new)
src/engine/runtime/session.ts     (new)
src/engine/runtime/timeEvents.ts  (new)
src/engine/runtime/settings.ts    (new)
src/engine/runtime/boot.ts        (new)
src/engine/core/hudClock.ts        (new)
src/game/environment/time-speed/   (exists: speed.ts, ratio.ts, accelerate.ts)
```

## Phase 0: Research

Three unknowns were resolved in [research.md](research.md): the tick rate, the snapshot transport and the render thread.

## Phase 1: Design

1. **Owner.** This repository; the runtime directory owns scheduling, transport, replay and saves.
2. **Cohesion.** The worker loop, the snapshot layout and the transports change together; the clock and the log change with replay; saves change with the state shape.
3. **Dependency direction.** `step` depends on the simulation modules; the runtime depends on `step` and the render; nothing in the simulation depends on the runtime.
4. **Interface depth.** `startSim`, `startRenderHost`, `replay` and `saveCity` and `loadCity`. `replay` has two call sites: `tests/engine/runtime/replay.test.ts` and `scripts/replay.mjs`; the snapshot views have two: `render.worker.ts` and `render3d.ts`.
5. **Special cases.** Both transports fill the same views, and both render threads run the same render module, so no consumer branches on either.
6. **State.** `RenderHostMachine` (`R001.5`, 5 states, 11 edges) and `CityClockMachine` (`R002.3`, 2 states, 4 edges).
7. **Environment.** The transport and the seed are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Constants and the step contract first, then the snapshot layout, the transports, interpolation, the render host and the wiring. Determinism, the log, the clock and the report follow. Saves come last, because they serialize the full state. Slots and migration follow the single save, then backups, checkpoints and sealing. The session machine, time controls and settings come next, and the boot timeout last.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the `networkFree` and `simDeterminism` blocks), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- runtime replay save`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). The snapshot buffer is exactly 573472 bytes. A tick runs at most 5 catch-up steps.

## Production caller chain

`mountCity` (`src/engine/index.ts`) -> `createCityRuntime` (`src/engine/core/runtime.ts`) -> `startSim` (`src/engine/runtime/simClient.ts`) -> `sim.worker.ts` -> `step` (`src/engine/runtime/step.ts`) -> `writeSnapshot` -> transfer or shared slot -> `render.worker.ts` or `render3d.ts`; the `createCityRuntime` frame loop -> `WorldMirror.interpolate` (`src/engine/runtime/worldSync.ts`). `pollEvents` -> the `events` command -> `InputLog.append`. `CityHandle.dispatch` -> `src/engine/core/actions.ts` -> `clock`, `saveCity`, `loadCity` or `exportBugReport`. Obsolete path deleted: the `tickSim` call in the `render3d.ts` frame loop.

## Cross-repo seams

none in rows. The live load reads `fleet.city.presence` through `CITY-SOURCE-R007.1`, whose contract is `specs/source/contracts/arbora-operations.md`. A host that wants shared memory sends the two isolation headers; overstory files that as its own row.
