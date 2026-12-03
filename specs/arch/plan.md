# CITY-ARCH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Pure modules for ids, frames, rebasing, attachment, handoff, streaming and aggregation sit under `src/engine/arch/` and are called from the tick and the frame loop.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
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

## Project Structure

```text
src/engine/arch/ids.ts, streams.ts, quantize.ts (new)
src/engine/arch/frames.ts, rebase.ts, attach.ts (new)
src/engine/arch/handoff.ts, streaming.ts, aggregate.ts, limits.ts (new)
tests/engine/arch/ (new)
e2e/arch.browser.ts (new)
```

## Phase 0: Research

No unknowns. The thresholds are starting defaults that a measurement replaces.

## Phase 1: Design

1. **Owner.** This repository; the architecture directory owns the contracts that the other spatial specs call.
2. **Cohesion.** Ids, streams and quantisation change together; frames, rebasing and attachment change together; handoff and streaming change with travel.
3. **Dependency direction.** Planet, multiscale and runtime call `arch`; `arch` depends on `step` and the generation queue only.
4. **Interface depth.** `childId`, `worldToLocal`, `rebaseIfNeeded`, `attach`, `HandoffMachine`, `updateStreaming` and `demote`.
5. **Special cases.** A vessel frame is a frame like a body frame, so attachment needs no second path.
6. **State.** `HandoffMachine` (`R004`, 5 states).
7. **Environment.** The host injects the transport, the token issuer and the directory. Server limits are `server.json` fields with stated defaults. No other environment variable exists.

## Phase 2: Task approach

Ids and quantisation first, then frames, rebasing and attachment, the handoff machine, streaming and aggregation, then the acceptance scenarios.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck`, `pnpm run lint`, `pnpm test -- tests/engine/arch`, `pnpm run test:e2e -- arch`, `pipelines-hook spec-standard`.

## Production caller chain

`step` (`src/engine/runtime/step.ts`) -> `rebaseIfNeeded` -> `attach`; travel command -> `HandoffMachine`; frame loop -> `updateStreaming`.

## Cross-repo seams

none in rows. `CITY-PLANET-R008` owns the continuous camera path; `CITY-MULTISCALE` owns transitions.
