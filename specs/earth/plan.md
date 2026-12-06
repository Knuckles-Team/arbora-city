# CITY-EARTH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`EarthSource` is one interface with two implementations: the arbora kind (the host injects a transport that calls the six served `world.*` operations and validates each envelope at the seam) and the demo kind (a deterministic synthetic table, labeled). The globe math is one pure module: the box guard, two projections, grouping, freshness order, normalization and the envelope-to-globe-data mapping. The engine holds no network code, as in the city.

## Structure

| Unit | File | Rows |
|---|---|---|
| Contract, schemas, demo | `src/source/earthSource.ts` | R001.1, R001.2, R001.3 |
| Globe math and render data | `src/engine/earth/globe.ts` | R002, R003, R004, R005 |
| Re-exports | `src/source/index.ts`, `src/engine/earth/index.ts`, `src/engine/index.ts` | R001 |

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
