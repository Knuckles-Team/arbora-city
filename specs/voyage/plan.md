# CITY-VOYAGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`deriveVoyage` builds ships from the run, activity, ingest and event reads. `ShipMachine` owns each ship's lifecycle. Event forms enter through the `CITY-MAPPING` catalog. Flight arcs and durations are pure functions of the ship key and the measured duration.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; the SHA-256 function is `src/engine/universe/sha256.ts` (planned, `CITY-UNIVERSE-R003.1`)
- **Storage**: N/A: ships are derived and never persisted
- **Testing**: Vitest suites under `tests/engine/voyage/`
- **Target Platform**: Evergreen browsers with WebGL 2
- **Project Type**: library module inside the one npm package
- **Performance Goals**: `mergeConvoys` for 5000 ships under 4 ms
- **Constraints**: no randomness, no clock, no connector name in `src/engine/voyage/`
- **Scale/Scope**: 26 rows; 4 ship classes; at most 400 rendered ships

## Constitution Check

- R-I The engine shows; the host fetches: pass.
- R-II The city is a projection of classes: pass. Class follows source row kind.
- R-III Live and demo never mix unlabelled: pass. Ships carry provenance from their source row.
- R-VI Every lifecycle is an explicit machine: pass. `R001.1`.
- R-VIII Combat is play, never signal: pass. `R003.2` and the negative cases forbid destruction.
- R-IX The city never decides; Arbora authorizes: pass. `R006.1` shows previews and confirms through `CITY-SOURCE-R008`.
- R-X Demo is never a fallback: pass. A missing read shows `unavailable`.
- R-XI The simulation is deterministic: pass. `R001.2`.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/voyage/derive.ts      (new)
src/engine/voyage/types.ts       (new)
src/engine/voyage/ship.ts        (new)
src/engine/voyage/fuel.ts        (new)
src/engine/voyage/path.ts        (new)
src/engine/voyage/launch.ts      (new)
src/engine/voyage/docking*.ts    (new)
src/engine/voyage/*.ts           (new, one per class and route form)
tests/engine/voyage/*.test.ts    (new)
```

## Phase 0: Research

No unknowns. Each read is served by `ARBORA-OPS-R964`, `ARBORA-OPS-R974`, `ARBORA-OPS-R975` and `ARBORA-OPS-R976`.

## Phase 1: Design

1. **Owner.** This repository owns the forms; arbora owns the reads.
2. **Cohesion.** Classes change with their source rows; the lifecycle changes with nothing else.
3. **Dependency direction.** Voyage depends on the universe bodies and the mapping catalog.
4. **Interface depth.** `deriveVoyage` and `ShipMachine` are the entry points.
5. **Special cases.** An unclassed kind, a missing budget and an unknown code each have one honest state.
6. **State.** Each ship holds its machine state; everything else is derived.
7. **Environment.** No environment variable.

## Phase 2: Task approach

Types and the ship machine first, then classes, fuel, routes, docking, launch and flight, then the cap.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`.

## Production caller chain

`createCityRuntime` -> `deriveVoyage` -> `ShipMachine.dispatch`, `fuelGauge`, `flightPath`. `injectLive` -> `effectFor` -> the form modules of `R002`, `R004`, `R005` and `R006.4`.

## Cross-repo seams

- `ARBORA-OPS-R960`, `ARBORA-OPS-R916.1`, `ARBORA-OPS-R021.4.1`, `ARBORA-OPS-R021.4.5`, `ARBORA-OPS-R033`, `ARBORA-A2A-R002`, `ARBORA-OPS-R018.2.2`, `ARBORA-OPS-R020.4` and `ARBORA-OPS-R007.2` provide the data. Contract: [contracts/arbora-reads.md](contracts/arbora-reads.md).
