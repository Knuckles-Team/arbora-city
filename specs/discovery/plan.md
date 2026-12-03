# CITY-DISCOVERY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Four pure modules in `src/engine/discovery/` turn served reads into survey, bay, refinery and anomaly forms. Each module maps a served state through a catalog table; a state the table lacks shows an honest label. The anomaly list joins the anomaly modules.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vitest` 5
- **Storage**: N/A: the fog set lives in the page and is not stored
- **Testing**: Vitest suites under `tests/engine/discovery/`
- **Project Type**: library
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Performance Goals**: all discovery modules together under 1 ms per snapshot for 200 sources and 100 drift records
- **Constraints**: no connector name in engine code; no payload shown
- **Scale/Scope**: 24 rows over 9 new source files

## Constitution Check

- R-I The engine shows; the host fetches: pass.
- R-II The city is a projection of classes: pass. Crate shapes come from record type classes.
- R-III Live and demo never mix unlabelled: pass.
- R-VI Every lifecycle is an explicit machine: pass. Job stage and drift state come from served states.
- R-VIII Combat is play, never signal: pass. Anomalies are sealed, fenced or mended; nothing is harmed.
- R-IX The city never decides; Arbora authorizes: pass. Repairs go through `CITY-CONTROL`.
- R-X Demo is never a fallback: pass. A missing read shows its gap.
- R-XI The simulation is deterministic: pass. Decor uses seeded placement.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/discovery/fog.ts       (new)
src/engine/discovery/survey.ts    (new)
src/engine/discovery/lamps.ts     (new)
src/engine/discovery/impact.ts    (new)
src/engine/discovery/bays.ts      (new)
src/engine/discovery/harvest.ts   (new)
src/engine/discovery/refinery.ts  (new)
src/engine/discovery/anomalies.ts (new)
src/engine/discovery/decor.ts     (new)
tests/engine/discovery/*.test.ts  (new)
```

## Phase 0: Research

No unknowns. The operations were read from the served specifications, and each added field is served by an arbora row cited in the requirements.

## Phase 1: Design

1. **Owner.** This repository owns the forms; arbora serves the reads; medulla decides drift and quarantine.
2. **Cohesion.** One module per family; each changes with its reads.
3. **Dependency direction.** Discovery depends on the catalog and `placeBuilding`; the runtime depends on discovery.
4. **Interface depth.** One function per form; callers: `createCityRuntime` and `applyEvent`.
5. **Special cases.** Unmapped states and classes share one honest label path.
6. **State.** The fog set is page-local; every other state comes from served records.
7. **Environment.** None.

## Phase 2: Task approach

Fog and bays first, then harvest, refinery, anomalies, the list and decor.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`.

## Production caller chain

`createCityRuntime` -> `CitySource.<read>()` -> the module of `src/engine/discovery/` -> `placeBuilding` or the form layer. `pollEvents` -> `applyEvent` -> `catalog.effectFor` -> `src/engine/discovery/<module>.ts`.

## Cross-repo seams

- `ARBORA-OPS-R020.6.2`, `ARBORA-OPS-R020.4`, `ARBORA-OPS-R020.6.7`, `ARBORA-OPS-R042.4` and `ARBORA-FLEET-R082.1` provide the data. Contract: [contracts/arbora-reads.md](contracts/arbora-reads.md).
