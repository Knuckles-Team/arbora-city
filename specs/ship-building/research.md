# CITY-SHIPBUILD — Research

## Grounding

- The catalog rows: `CITY-SHIPBUILD-R001.1` to `CITY-SHIPBUILD-R001.9`.
- The assembly rows: `CITY-SHIPBUILD-R002.1` to `CITY-SHIPBUILD-R002.4`.
- The scale-class rows: `CITY-SHIPBUILD-R003.1` to `CITY-SHIPBUILD-R003.4`.
- The cosmetic rows: `CITY-SHIPBUILD-R004.1` to `CITY-SHIPBUILD-R004.4`.
- The physics rows: `CITY-SHIPBUILD-R005.1` to `CITY-SHIPBUILD-R005.4`.
- The build-record rows: `CITY-SHIPBUILD-R006.1` to `CITY-SHIPBUILD-R006.4`.
- The interior rows: `CITY-SHIPBUILD-R007.1` to `CITY-SHIPBUILD-R007.4`.
- The render-budget rows: `CITY-SHIPBUILD-R008.1` to `CITY-SHIPBUILD-R008.3`.
- The preset rows: `CITY-SHIPBUILD-R009.1` to `CITY-SHIPBUILD-R009.8`.
- The docking rows: `CITY-SHIPBUILD-R010.1` to `CITY-SHIPBUILD-R010.3`.
- The drone rows: `CITY-SHIPBUILD-R011.1` to `CITY-SHIPBUILD-R011.3`.
- The EVA and rover rows: `CITY-SHIPBUILD-R012.1` to `CITY-SHIPBUILD-R013.4`.
- The wiring rows: `CITY-SHIPBUILD-R014.1` to `CITY-SHIPBUILD-R014.2`.
- The bound suites carry `CITY-SHIPBUILD-R003.1` to `CITY-SHIPBUILD-R003.4` under `tests/engine/shipbuild/scaleClass.test.ts`.

## Assumptions

- A-1: Four rows are landed; fifty-five are planned. Status: resolved-by-fact `CITY-SHIPBUILD-R003.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The drone machine raises in camelCase. Status: resolved-by-fact `CITY-SHIPBUILD-R011.1`. Decision: the clause carries ILLEGAL_DRONE_TRANSITION in UPPER_SNAKE.
- A-3: Some rows name constants rather than refusals. Status: resolved-by-fact `CITY-SHIPBUILD-R003.1`. Decision: SCALE_CLASSES and PAINT_PALETTE stay out of the clauses.
- A-4: The docking machine raises on illegal pairs without naming a code. Status: resolved-by-fact `CITY-SHIPBUILD-R010.2`. Decision: that clause carries none until a row names one.

## Gap sweep

- crud: `CITY-SHIPBUILD-R006.1` (a build saves, loads, lists and edits).
- consumers: `CITY-SHIPBUILD-R014.1` (the simulation step consumes the ship machines).
- config: `CITY-SHIPBUILD-R001.1` (the component catalog is data).
- docs: n/a: the row text names the figures.
- observability: `CITY-SHIPBUILD-R008.3` (the draw-call count reports the build).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-SHIPBUILD-R014.2` (the frame time stays under 33 ms).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the shipyard never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the shipyard in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One catalog of components serves presets, builds and rovers.

## Alternatives

- Per-ship part tables. Rejected: one component catalog feeds every preset and build.
- Load-on-demand room interiors. Rejected: the walk proves a continuous path without loads.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Fifty-five rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 73 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 14 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-SHIPBUILD-R001. Closed by: CITY-SHIPBUILD-R001
