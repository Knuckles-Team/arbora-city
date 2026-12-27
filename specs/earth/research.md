# CITY-EARTH — Research

Findings that support the decisions in [plan.md](plan.md).

## Grounding

- The seam types and the six envelope schemas: `src/source/earthSource.ts:64` (bbox), `src/source/earthSource.ts:135` (the union), `src/source/earthSource.ts:155` (the census classes) and `src/source/earthSource.ts:184` (servedRead).
- The pure globe math: `src/engine/earth/globe.ts:89` (guardBox), `src/engine/earth/globe.ts:198` (globeView) and `src/engine/earth/globe.ts:277` (degrade).
- The host contract the world reads join: `src/source/citySource.ts:223` (CitySource).
- The demo source refuses the methods it does not hold: `src/source/demo/index.ts:33` (refuse).
- The bound tests: `tests/source/earthSource.test.ts:120`, `tests/engine/earth.test.ts:158`, `tests/engine/earth.test.ts:201`, `tests/engine/earth.test.ts:254` and `tests/engine/earth.test.ts:276`.
- The served envelope contract: `specs/earth/contracts/world-envelopes.md:3` (Provider and Consumer lines).
- The census contract: `specs/earth/contracts/geospatial-v1.md:3` (Provider line).
- Cross-repo rows: `ARBORA-WORLD-R001`..`ARBORA-WORLD-R008` serve the six envelopes in arbora `specs/world-queries`; `MEDULLA-GEOSPATIAL-R001` declares the twenty census classes in medulla `specs/geospatial-world-model`.
- The rollup row: `CITY-EARTH-R001`; its children `CITY-EARTH-R001.1` and `CITY-EARTH-R001.2` deliver the reads and the schemas.

## Assumptions

- A-1: The world reads are not landed. `CitySource` holds no world member and `operations.json` names no world id. Status: resolved-by-fact `src/source/citySource.ts:223`. Decision: the row keeps its specified behaviour, its clauses describe it, and the implementation waits on the served family.
- A-2: The census is exactly the twenty `geospatial-v1` classes. Status: resolved-by-fact `MEDULLA-GEOSPATIAL-R001`. Decision: the legend renders the served census and the parity test pins the class list.
- A-3: Earth mode holds no world data of its own. Status: decided D-1. Decision: the engine reads only through `CitySource` and the demo source refuses world reads.

## Gap sweep

- crud: n/a: the family reads served envelopes and holds no stored state.
- consumers: `CITY-EARTH-R003` (the host render surface consumes each view).
- config: n/a: the family holds no knob; the host injects the transport and the clock.
- docs: n/a: the two contract files carry the seam documentation.
- observability: n/a: the package is schema validation and pure math; it emits no metrics.
- security-privacy: `CITY-EARTH-R005` (people are not a query type and the legend holds no person class).
- performance: n/a: the math runs over served item sets; the frame budgets belong to the performance family.
- deploy: n/a: the embed ships in the package build; the release family owns the artifact.
- non-goals: `CITY-EARTH-R001` (the rollup holds no world data of its own).

## Contradictions

- same-repo: C-1
- cross-repo-index: none found; every cited row resolves in the index.
- constitution: none found against the repository articles; R-I and R-II hold.
- ecosystem-boundaries: none found; served operations belong to arbora and the vocabulary to medulla, as the routing table places them.
- C-1: the R004 line claimed a `stale: true` mark that the code never sets. Resolution: resolved `src/engine/earth/globe.ts:277`; the line text now describes the aging the bound test asserts.

## Alternatives

- A separate earth source interface beside `CitySource`. Rejected: one host contract keeps one seam; the refactor removed the separate interface.
- A placeholder for an empty or refused read. Rejected: fabrication is impossible by construction and a refusal renders its own reason.
- A locally recomputed census legend. Rejected: the legend renders the served census and the parity test pins the classes.
- A boolean staleness flag on aged items. Rejected: the bound test asserts `ageSeconds` per timed item and the host owns any horizon.
- Cesium ion as the tile source. Rejected: one host token in the engine graph and a service dependency the demo source cannot serve; a self-hosted, attributed source keeps the seam honest.
- Google Photorealistic 3D Tiles. Rejected: their terms do not allow this use, and the row text excludes them.
- A runtime geodetic dependency on the candidate package. Rejected: the engine imports nothing from a package under a trial pin; the ported formulas carry the attribution.

## Decisions

- D-1: Earth mode is a renderer over the city source; the package holds no world data of its own.
- D-2: Staleness is an age, not a flag: `degrade` returns `ageSeconds` per timed item and the host owns the horizon.
- D-3: The world-reads row stays specified until the served family lands; its clauses describe the specified behaviour.
- D-4: The real-world layer is a renderer over an injected tile source: the engine holds no tile data, no tile URL and no vendor branch; the licence and the attribution are facts of the source, and the row text excludes the sources whose terms do not allow the use.
- D-5: The geodetic bridge is ported math with an attributed revision pin, not a dependency: the engine imports nothing from `third_party/`, and the bridge stays renderer math outside the detmath rule of `CITY-ARCH-R015`.

## External sources

Read on 2026-12-27: the README, the licence file and the package docs of [3DTilesRendererJS](https://github.com/NASA-AMMOS/3DTilesRendererJS) (Apache-2.0) and the `core` package of [three-geospatial](https://github.com/takram-design-engineering/three-geospatial) (MIT). Nothing was run, so the numbers of the candidates are their own statements. Both are `reference` entries of `CITY-PACKAGE-R013` with their pinned revisions.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The R004 line claimed a `stale: true` mark that the code never sets. Closed by: decided D-2.
- R-2: The R001.1 line and its bound test are planned; the world reads wait on the served family. Closed by: decided D-3.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 7 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked all of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-3: Independent review marked 2 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-EARTH-R001. Closed by: CITY-EARTH-R001
