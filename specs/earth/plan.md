# CITY-EARTH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`EarthSource` is one interface with two implementations: the arbora kind (the host injects a transport that calls the six served `world.*` operations and validates each envelope at the seam) and the demo kind (a deterministic synthetic table, labeled). The globe math is one pure module: the box guard, two projections, grouping, freshness order, normalization and the envelope-to-globe-data mapping. The engine holds no network code, as in the city.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `zod` 4.6 for the seam schemas; `three` 0.186 stays a peer dependency the host owns
- **Storage**: N/A: the engine keeps no durable state; arbora serves every fact
- **Testing**: Vitest suites under `tests/source/earthSource.test.ts` and `tests/engine/earth.test.ts`
- **Target Platform**: Evergreen browsers and the embeddable web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: the math is linear in the envelope; one envelope maps to render data in one pass
- **Constraints**: no network code in the engine (R-I); one envelope contract serves every renderer (locked D1)
- **Scale/Scope**: six served envelope kinds, twenty `geospatial-v1` classes

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code; the host injects the `EarthSource`.
- R-II The city is a projection of classes: pass. The legend renders arbora's class rollup, never a name-keyed form.
- R-III Live and demo never mix unlabelled: pass. Every demo item carries `source: 'demo-synthetic'`.
- R-IV Generated assets are built, never committed: pass. The earth area adds no generated asset.
- R-V Budgets are gates: pass. The earth math adds no frame budget; the host renderer owns the pixels.
- R-VI Every lifecycle is an explicit machine: pass. Earth adds one read union, `served` or `refused`, and no lifecycle.
- R-VII Original identity: pass. No asset enters the earth module graph.
- R-VIII Combat is play, never signal: pass. The census is events, assets and infrastructure; combat has no globe form.
- R-IX The city never decides; Arbora authorizes: pass. Earth mode reads only; the planet is read-only here.
- R-X Demo is never a fallback: pass. The demo source is labeled and the host chooses it; failure never swaps it in.
- R-XI The simulation is deterministic: pass. The demo source is a fixed seed table; the math is pure.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.
- R-XIII Upstream engines and tools sit behind our seams: pass. The renderer and the served ops stay behind the source seam.

## Project Structure

```text
src/source/earthSource.ts         (new: contract, schemas, demo source)
src/engine/earth/globe.ts        (new: pure globe math and render data)
src/engine/earth/index.ts         (new: re-exports the module)
src/source/index.ts               (kept: re-exports the contract)
src/engine/index.ts               (kept: re-exports the earth module)
tests/source/earthSource.test.ts  (new)
tests/engine/earth.test.ts        (new)
```

| Unit | File | Rows |
|---|---|---|
| Contract, schemas, demo | `src/source/earthSource.ts` | R001.1, R001.2, R001.3 |
| Globe math and render data | `src/engine/earth/globe.ts` | R002, R003, R004, R005 |
| Re-exports | `src/source/index.ts`, `src/engine/earth/index.ts`, `src/engine/index.ts` | R001 |

## Phase 0: Research

No unknowns: the envelope shapes are served and fixed by arbora (`ARBORA-WORLD-R001`..`R008`), and the vocabulary is the `geospatial-v1` world model (`MEDULLA-GEOSPATIAL-R001`). Both are consumed through the served contract, never redefined.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** The contract, its schemas and the demo source change together in `src/source/earthSource.ts`; the globe math changes in one module.
3. **Dependency direction.** The engine depends on the source contract and on nothing else for globe data; the source depends on zod only.
4. **Interface depth.** `EarthSource` carries six reads behind one union. Call sites: `src/source/index.ts` re-exports it; `src/engine/earth/globe.ts` imports its types.
5. **Special cases.** An antimeridian-crossing box refuses with its limitation named; coordinate-less items drop; an empty envelope yields empty render data.
6. **State.** None held: one read is `served` with a validated envelope, or `refused` with the served reason unchanged.
7. **Environment.** No environment variable exists; the host injects the source.

## Phase 2: Task approach

Write the contract and the schemas first, bound by the seam tests. Then the demo source, the pure math, the envelope-to-globe mapping and the degradation story. The ethics parity holds by construction: the module graph imports nothing but types.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm run test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane.

## Production caller chain

Host embed -> `EarthSource.bbox`..`resolve` -> `schema.parse` -> `EarthRead` -> `globeView` or `degrade` -> render data. The demo kind replaces only the source; the chain is the same.

## Cross-repo seams

- `ARBORA-WORLD-R001`..`R008` (arbora, `api/ops/world.py`) serve the six envelopes this package consumes; the shapes are arbora's and are validated here at the seam. Contract: [contracts/world-envelopes.md](contracts/world-envelopes.md).
- `MEDULLA-GEOSPATIAL-R001` (medulla) fixes the `geospatial-v1` vocabulary the census rolls up. Contract: [contracts/geospatial-v1.md](contracts/geospatial-v1.md).

## Reuse

- The envelope shapes are arbora's (`arbora/api/ops/world.py`, `ARBORA-WORLD-R001`..`R008`); the schemas mirror them field for field and validate at the seam instead of redefining them.
- The census is arbora's rollup (`world.layers.rollup`, `ARBORA-WORLD-R006`); the legend renders the census, it never recomputes one.
- The degradation story mirrors `CITY-SOURCE`'s failed-read story: the refusal's own reason shows, invented data never swaps in.

## Decisions

- D-earth-1: one `EarthRead` union (`served` | `refused`) instead of throwing — the globe renders refusals as first-class state, the same way the city renders a stale read.
- D-earth-2: the math module imports nothing but types. Projections are pure functions of the point and the view parameters; the host's renderer (three.js globe, CesiumJS, terminal table, desktop panel) owns the pixels. This is what lets one envelope serve every renderer (locked D1).
- D-earth-3: the antimeridian limitation is named in the refusal text, mirroring arbora's own refusal — the globe does not paper over a box the served family refuses.

## Live wiring

The host embed injects an `EarthSource` built from its transport (the same `ArboraTransport` shape the city uses); the demo source is what a host without Arbora injects. No server, no store, no second registry.
