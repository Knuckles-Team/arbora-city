# CITY — Research

## Grounding

- The backend and material rows: `CITY-RENDER-R001.1` to `CITY-RENDER-R001.5`.
- The environment rows: `CITY-RENDER-R002.1` to `CITY-RENDER-R002.7`.
- The photo rows: `CITY-RENDER-R003.1` to `CITY-RENDER-R003.4`.
- The atmospheric rows: `CITY-RENDER-R004.1` to `CITY-RENDER-R004.4`.
- The light and fog rows: `CITY-RENDER-R005.1` to `CITY-RENDER-R005.8`.
- The shadow rows: `CITY-RENDER-R006.1` to `CITY-RENDER-R006.5`.
- The post-pipeline rows: `CITY-RENDER-R007.1` to `CITY-RENDER-R007.11`.
- The LOD rows: `CITY-RENDER-R008.1` to `CITY-RENDER-R008.5`.
- The particle rows: `CITY-RENDER-R009.1` to `CITY-RENDER-R009.6`.
- The wind and foliage rows: `CITY-RENDER-R010.1` to `CITY-RENDER-R010.4`.
- The cluster culling row: `CITY-RENDER-R012`.
- The splat planet renderer rows: `CITY-RENDER-R019.1` to `CITY-RENDER-R019.6`.
- The bound suites carry `CITY-RENDER-R001.1` to `CITY-RENDER-R019.6` under `tests/engine/render/`, `tests/game/` and `e2e/`.

## Assumptions

- A-1: Thirty-three rows are landed; twenty-seven are planned. Status: resolved-by-fact `CITY-RENDER-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The weather and photo machines raise in camelCase. Status: resolved-by-fact `CITY-RENDER-R002.3`. Decision: the clauses carry ILLEGAL_WEATHER_TRANSITION and ILLEGAL_PHOTO_TRANSITION in UPPER_SNAKE.
- A-3: Some rows name constants rather than refusals. Status: resolved-by-fact `CITY-RENDER-R001.2`. Decision: those clauses carry none.
- A-4: The cluster row already holds its clauses. Status: resolved-by-fact `CITY-RENDER-R012`. Decision: they stay as written.
- A-5: The splat planet figures come from the owner standard, not from a measurement on this host. Status: resolved-by-fact `CITY-RENDER-R019.1`. Decision: the rows carry the figures (16x16x16 bricks, two gradient steps, 29 levels to a 6371 km radius, about 60 compute passes per frame) and the implementation measures and reports.

## Gap sweep

- crud: `CITY-RENDER-R005.1` (the light registry adds, replaces and removes).
- consumers: `CITY-RENDER-R007.10` (the render host consumes the pipeline).
- config: `CITY-RENDER-R001.1` (the backend reads the startup setting).
- docs: n/a: the row text names the figures.
- observability: `CITY-RENDER-R001.4` (the perf run reports its backend).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-RENDER-R001.5` (the program budget guards growth).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the renderer never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the seam keeps three.js types out of the game code.
- ecosystem-boundaries: none found; the family owns the renderers in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One backend seam serves both render threads.
- D-3: The splat planet renderer ports the reference techniques into this code base and never depends on the reference engine; the attribution lands in THIRD-PARTY-NOTICES.
- D-4: The splat planet renderer requires WebGPU; without it the embed page keeps its non-planet views and hands the planet to the understory app.

## Alternatives

- Per-thread renderer constructors. Rejected: one seam in the backend module serves both threads.
- Raw ShaderMaterial passes. Rejected: node materials from the style keep the kit swappable.
- Depend on the reference splat engine as a package. Rejected: it is an app, not a library, and constitution R-XIII keeps upstream types out of the game code, so the techniques are ported.
- A WebGL2 splat fallback. Rejected: the splat pipeline needs WebGPU compute and 64-bit atomics; the hand-off covers browsers and phones without it.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- Reviewer: independent review lane (spec-red-team), review before merge.
- R-1: Twenty-seven rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 70 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 8 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-RENDER-R002. Closed by: CITY-RENDER-R002
