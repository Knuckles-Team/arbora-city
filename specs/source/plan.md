# CITY-SOURCE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`CitySource` is one interface with two implementations. The Arbora source turns each method into one or more listed Arbora operations through a host-injected transport. The runtime polls `events.list` and `fleet.city.activity` and applies each event through the mapping catalog. The simulation generators run only behind the demo source.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: event poll every 1000 ms by default; one poll applies up to 400 events within 4 ms of main-thread time
- **Constraints**: no network code; every payload validated; no fact invented
- **Scale/Scope**: 31 operations; 11 event kinds; 2 cursors

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. The control methods carry tool calls and decisions only.
- R-IX The city never decides; Arbora authorizes: pass. Every control write sends `require_plan` and executes only under the returned plan.
- R-X Demo is never a fallback: pass. The demo refuses control writes; a live failure never switches source.
- R-XI The simulation is deterministic: pass. Source results enter the simulation only as logged inputs.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/source/citySource.ts      (new)
src/source/schemas.ts         (moved, extended)
src/source/operations.json    (new)
src/source/transport.ts       (new)
src/source/arbora.ts          (new)
src/source/connection.ts      (new)
src/source/errors.ts          (new)
src/source/demo/index.ts      (new)
src/source/demo/fleetSnapshot.ts (moved)
src/engine/core/events.ts     (moved, gains applyEvent)
src/engine/core/sim.ts        (moved, generators gated to demo)
src/engine/core/avatarPresence.ts (moved, polls the snapshot)
tests/source/*.test.ts        (new)
```

## Phase 0: Research

No unknowns. Poll rather than push: Arbora serves cursor reads for every stream the city needs, and a poll works through every host transport, including a desktop bridge.

## Phase 1: Design

1. **Owner.** This repository owns the contract and the two sources; arbora owns every operation.
2. **Cohesion.** The interface, schemas and operation list change together when Arbora adds an operation; the event application changes with the mapping catalog and stays in the engine.
3. **Dependency direction.** The engine depends on `CitySource`; the Arbora source depends on `ArboraTransport`; hosts implement the transport. No arrow points from the package to a host.
4. **Interface depth.** `CitySource` hides paging, combining, parsing and the write flow. Its two call sites are `src/embed/main.ts` and overstory's `src/apps/city/components/CityPage.tsx`; its two implementations are `src/source/arbora.ts` and `src/source/demo/index.ts`.
5. **Special cases.** Every stream uses the same cursor, gap and degrade rules; no stream has its own retry or fallback.
6. **State.** The planet methods add no machine: a call while the source is not `Live` queues. `SourceConnectionMachine` (`R003`) with 5 states, 5 events and 10 edges.
7. **Environment.** The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Interface and schemas first, then the operation list, the Arbora source, the machine, the tick, cursors, demo, presence and writes. Then the presence activity fields and the control methods, after their Arbora rows land.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- source`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`mountCity` -> `createCityRuntime` -> `pollEvents` -> `source.events` (`src/source/arbora.ts`) -> `transport.invoke('events.list' | 'fleet.city.activity')` -> host gateway -> Arbora `invoke`. Each batch -> `applyEvent` (`src/engine/core/events.ts`) -> `catalog.effectFor` -> the form module. Control: `control.request` (`src/engine/control/controller.ts`) -> `source.callTool`, `source.decideApproval` or `source.decideProposal` -> `write(op, params, { requirePlan: true })` -> `transport.invoke` -> Arbora `invoke`; `source.confirm` -> the same operation with `plan_ref` and `execute: true`. Obsolete path deleted: the `EventSource('/avatar/presence')` stream client of overstory `src/apps/city/api.ts`.

## Cross-repo seams

- `ARBORA-FLEET-R084`, `R087`, `R088`, `R090` (fleet city reads and the edit layer), `ARBORA-OPS-R915.1` (presence), `ARBORA-OPS-R916.1` (tool-call activity), `ARBORA-OPS-R960` (observer events) `ARBORA-OPS-R961` (machines), `ARBORA-OPS-R915.2` (presence activity), `ARBORA-OPS-R007.3` (caller-requested plans), `ARBORA-FLEET-R015` (`fleet.call`), `ARBORA-OPS-R918.1` and `R918.3` (approvals), `ARBORA-OPS-R022.2.3` and `ARBORA-OPS-R962` (proposals) provide the operations that `R001.3`, `R002`, `R004`, `R007`, `R007.1` and `R010` consume. Contract: [contracts/arbora-operations.md](contracts/arbora-operations.md).
- `ARBORA-FLEET-R160.1` to `ARBORA-FLEET-R160.6` provide the planet operations that `R013.2`, `R013.3` and `R013.7` consume. Contract: [contracts/planet-operations.md](contracts/planet-operations.md).
- `CITY-SOURCE-R011.1` provides the scenario format to the sandbox driver `ARBORA-DEPLOY-R019.9`. Contract: [contracts/scenario-format.md](contracts/scenario-format.md).
