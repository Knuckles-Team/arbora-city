# CITY-MAPPING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`catalog.json` is data. `roleFor` scores roles from `fleet.city.classes` entries. `applyEvent` looks up each event kind in the catalog and calls one form module. The connector table in `data-model.md` is the fixture for the role test.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: `roleFor` for 200 connectors in under 5 ms
- **Constraints**: no connector name in engine code or the catalog
- **Scale/Scope**: 35 roles, 31 capability forms, about 90 connectors

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. Emergency forms show remediation and alerts; none harms an entity.
- R-IX The city never decides; Arbora authorizes: pass. Forms show facts; actions go through `CITY-CONTROL`.
- R-X Demo is never a fallback: pass. A missing fact shows its gap, not demo data.
- R-XI The simulation is deterministic: pass. Effects enter the simulation as logged events.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/mapping/catalog.json   (new)
src/engine/mapping/catalog.ts     (new)
src/engine/mapping/iri.ts         (new)
src/engine/mapping/resolve.ts     (new)
src/engine/mapping/roles.ts       (new)
src/engine/forms/*.ts             (new, one per capability form)
src/engine/core/encoding.ts       (moved)
tests/fixtures/fleet-classes.json (new)
tests/engine/mapping*.test.ts     (new)
```

## Phase 0: Research

No unknowns. Each connector's anchor classes were read from its content pack; the result is the table in `data-model.md`.

## Phase 1: Design

1. **Owner.** This repository owns the catalog; each connector owns its classes; Arbora owns the reads.
2. **Cohesion.** Catalog entries change together with form modules; role derivation changes only with the scoring rule.
3. **Dependency direction.** The engine depends on the catalog; the catalog depends on ontology IRIs only.
4. **Interface depth.** `roleFor` and `effectFor` are the two entry points. Callers: `deriveCity` and `applyEvent`.
5. **Special cases.** An unmapped connector and an unmapped event both use the same honest default; no per-connector branch exists.
6. **State.** none: the catalog is immutable after load; lifecycle states come from the events the forms show.
7. **Environment.** Environment. The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Catalog and schema first, then the merge, role derivation and the no-name test, then capability forms in driver order (fleet, ingest, runs, tool calls, observer streams, machines), then roles.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`createCityRuntime` -> `loadCatalog` -> `resolveCatalog` with `fleet.city.rules`. `deriveCity` -> `roleFor` per `fleet.city.classes` entry -> `placeBuilding`. `pollEvents` -> `applyEvent` -> `catalog.effectFor(kind)` -> `src/engine/forms/<form>.ts`. Obsolete path deleted: the server-name lookups in overstory `src/apps/city/core/mapping.ts`.

## Cross-repo seams

- `ARBORA-FLEET-R090`, `ARBORA-FLEET-R088`, `ARBORA-OPS-R960`, `ARBORA-OPS-R961` and `ARBORA-OPS-R916.1` provide the data the forms show. Contract: [contracts/arbora-reads.md](contracts/arbora-reads.md).
- `CITY-MAPPING-R004.1` provides the coverage manifest to `ARBORA-FLEET-R085.2` and `SCION-CONNECTOR-CONTROL-R932`. Contract: [contracts/coverage-manifest.md](contracts/coverage-manifest.md).
