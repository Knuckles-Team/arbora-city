# CITY-WATER — Research

## Grounding

- The wave rows: `CITY-WATER-R001.1` to `CITY-WATER-R001.4`.
- The ocean and river rows: `CITY-WATER-R002.1` to `CITY-WATER-R003.6`.
- The shore rows: `CITY-WATER-R004.1` to `CITY-WATER-R004.5`.
- The underwater rows: `CITY-WATER-R005.1` to `CITY-WATER-R005.6`.
- The reflection and budget rows: `CITY-WATER-R006.1` to `CITY-WATER-R007.5`.
- The hazard rows: `CITY-WATER-R008.1` to `CITY-WATER-R008.5`.
- The transient water rows: `CITY-WATER-R009.1` to `CITY-WATER-R009.4`, on the window of `CITY-PLANET-R016.6`.
- The underground water rows: `CITY-WATER-R010.1` to `CITY-WATER-R010.4`, on the water table of `CITY-PLANET-R016.7`.
- The bound suites carry `CITY-WATER-R001.1` to `CITY-WATER-R010.4` under `tests/engine/water/`, `tests/game/hazards/` and `e2e/`.

## Assumptions

- A-1: Nine rows are landed; thirty are planned. Status: resolved-by-fact `CITY-WATER-R008.3`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The family names no refusal codes anywhere in its rows. Status: resolved-by-fact `CITY-WATER-R001.1`. Decision: every clause carries none.
- A-3: The transient and underground water numbers (the foam thresholds 0.01 and 0.1 m per frame, the 5 s fade, the cave water at the table level, the spring patch) come from the owner standard and the survey contract of `CITY-PLANET-R016.6` and `CITY-PLANET-R016.7`, not from a measurement on this host. Status: resolved-by-fact `CITY-WATER-R009.2`. Decision: the rows carry the numbers.

## Gap sweep

- crud: `CITY-WATER-R008.1` (zones are defined, entered and found).
- consumers: `CITY-WATER-R001.3` (the boat and shader consume one wave table).
- config: n/a: the family holds no knob; the wind and tide carry the inputs.
- docs: n/a: the row text names the figures.
- observability: `CITY-WATER-R007.4` (the pass timer reports one water entry).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-WATER-R007.1` (the water pass holds its draw budget).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: water never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the water engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One wave table feeds the shader, the physics and the boat.
- D-3: The water is a dedicated surface drawn by the water pass, not splats: the splat depth pass is opaque and no-sort (`CITY-RENDER-R019.3`), the pass assumes one node material with per-body parameters, and the transient window hands a height-field grid to the renderer (`CITY-PLANET-R016.6`). The trade-off — one extra pass over the view region — buys a smooth surface without sort order or a second material.
- D-4: The transient surface reads the committed window depth grid; the simulation itself belongs to `CITY-PLANET-R016.6` and this family never steps it.
- D-5: Cave water and spring pools draw as one water-patch instance draw, so the pass budget is 6 draw calls per view (ocean, rivers, lakes, waterfalls, transient surface, water patch); the low tier draws no underground water.
- D-6: Ice thickness comes from the climate step of `CITY-PLANET-R024.3`. The water pass draws it and holds no freeze rule of its own.
- D-7: Play reads the water state of `CITY-PLANET-R016.10`. The drawn window adds detail and decides nothing.

## Alternatives

- Per-material wave noise. Rejected: one wave table feeds GPU and physics.
- A planar reflection camera. Rejected: the water material samples the probe by tier.
- Splatted water. Rejected: the splat depth pass is opaque and no-sort, the surface would need its own material family, and a smooth water surface gains nothing from scattered points.
- A transient water material of its own. Rejected: one node material with per-body parameters keeps the shader count from growing with the water bodies.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Thirty rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 47 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 8 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-WATER-R001. Closed by: CITY-WATER-R001
