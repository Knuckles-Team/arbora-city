# CITY-ARCH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Pure modules for ids, frames, rebasing, attachment, handoff, streaming and aggregation sit under `src/engine/arch/` and are called from the tick and the frame loop.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6, `jolt-physics` 1.0.0 (our build), `recast-navigation` 0.44.0; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: none: the engine keeps no durable state; saves are owned by `CITY-RUNTIME`
- **Testing**: Vitest suites under `tests/engine/arch/`; Playwright suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers
- **Project Type**: library (one npm package with subpath exports) plus a headless server entry point
- **Performance Goals**: rebase and handoff each within one tick; streaming uploads at most 4 MiB per frame
- **Constraints**: no float32 vertex receives a coordinate above 10000 m; one owner of the actor at all times
- **Scale/Scope**: 64 queued tile requests, 2 in flight; one active settlement and demoted others

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/`.
- R-II The city is a projection of classes: pass. No row names a connector or an agent.
- R-III Live and demo never mix unlabelled: pass. A session carries its mode, and a play session never shows platform facts.
- R-IV Generated assets are built, never committed: pass. No asset is added.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. No asset is added.
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. pass. The module adds no write to the platform.
- R-X Demo is never a fallback: pass. A failed join refuses by code and never falls back to a fake session.
- R-XI The simulation is deterministic: pass. `R001` and `R006` use seeded streams and sim-time schedules.
- R-XII A world has one authoritative server, and it fails small: pass. Hosted player records and snapshots go through `RecordStore` to object storage, and a world restarts from its newest snapshot.

## Project Structure

```text
src/engine/arch/ids.ts, streams.ts, quantize.ts (new)
src/engine/arch/frames.ts, rebase.ts, attach.ts (new)
src/engine/arch/handoff.ts, streaming.ts, aggregate.ts, limits.ts (new)
src/engine/arch/genPool.ts, gen.worker.ts, detmath.ts, profiles.ts, pool.ts, wasm.ts (new)
src/engine/runtime/systems.ts (new)
src/server/wsServer.ts (new)
tests/package/foundation.test.ts, boundaries.test.ts (new)
tests/engine/arch/ (new)
e2e/arch.browser.ts (new)
```

## Phase 0: Research

Unknowns: the real 10 Hz city-update cost on the `phone` profile (`R006`), the cross-engine digest agreement of `detmath` (`R015`), and whether any kernel beyond `terrain-v1` earns WebAssembly (`R018`); each row's test measures it. The thresholds are starting defaults that a measurement replaces. Prototype measurements and carried-forward decisions are in [research.md](research.md).

## Phase 1: Design

1. **Owner.** This repository; the architecture directory owns the contracts that the other spatial specs call.
2. **Cohesion.** Ids, streams and quantisation change together; frames, rebasing and attachment change together; handoff and streaming change with travel.
3. **Dependency direction.** Planet, multiscale and runtime call `arch`; `arch` depends on `step` and the generation queue only.
4. **Interface depth.** `childId`, `worldToLocal`, `rebaseIfNeeded`, `attach`, `HandoffMachine`, `updateStreaming`, `demote`, `SYSTEMS`, `selectProfile`, `createPool`, `loadKernel` and `createGenPool`.
5. **Special cases.** A vessel frame is a frame like a body frame, so attachment needs no second path.
6. **State.** `HandoffMachine` (`R004`, 5 states).
7. **Environment.** The host injects the transport, the token issuer and the directory. Server limits are `server.json` fields with stated defaults. No other environment variable exists.

## Phase 2: Task approach

The foundation first: toolchain and boundary tests (`R011`, `R013`), the step host's system join (`R014`), deterministic math (`R015`), profiles (`R016`), pools (`R017`), then the kernel loader and the generation pool (`R018`, `R012`). Then ids and quantisation, frames, rebasing and attachment, the handoff machine, streaming and aggregation, then the acceptance scenarios. The server endpoint (`R019`) lands with `CITY-ONLINE-R001.6`.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck`, `pnpm run lint`, `pnpm test -- tests/engine/arch tests/package tests/server`, `pnpm run test:e2e -- arch`, `pipelines-hook spec-standard`.

## Production caller chain

`step` (`src/engine/runtime/step.ts`) -> `runSystems` -> each `GameSystem.step`; `sim.worker.ts` -> `loadUpstream` -> `createPhysicsWorld`, `createNavWorld`; `step` -> `stepPhysics` -> `stepCrowd`; `step` -> `rebaseIfNeeded` -> `attach`; travel command -> `HandoffMachine`; frame loop -> `updateStreaming`.

## Cross-repo seams

none in rows. `CITY-PLANET-R008` owns the continuous camera path; `CITY-MULTISCALE` owns transitions.
