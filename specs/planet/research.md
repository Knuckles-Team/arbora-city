# CITY-PLANET — Research

## Grounding

- The system and planet rows: `CITY-PLANET-R001.1` to `CITY-PLANET-R001.9`.
- The frame and globe rows: `CITY-PLANET-R002.1` to `CITY-PLANET-R002.6`.
- The colonization rows: `CITY-PLANET-R003.1` to `CITY-PLANET-R003.6`.
- The terraforming rows: `CITY-PLANET-R004.1` to `CITY-PLANET-R004.4`.
- The colony and star rows: `CITY-PLANET-R005.1` to `CITY-PLANET-R006.3`.
- The space-view rows: `CITY-PLANET-R007.1` to `CITY-PLANET-R007.4`.
- The camera and record rows: `CITY-PLANET-R008.1` to `CITY-PLANET-R009.2`.
- The weather rows: `CITY-PLANET-R010.1` to `CITY-PLANET-R010.5`.
- The biome rows: `CITY-PLANET-R011.1` to `CITY-PLANET-R011.7`.
- The archetype rows: `CITY-PLANET-R012.1` to `CITY-PLANET-R012.6`.
- The season rows: `CITY-PLANET-R013.1` to `CITY-PLANET-R013.5`.
- The local-weather rows: `CITY-PLANET-R014.1` to `CITY-PLANET-R014.14`.
- The noise-graph rows: `CITY-PLANET-R015.1` to `CITY-PLANET-R015.7`.
- The bound suites carry `CITY-PLANET-R001.1` to `CITY-PLANET-R015.7` under `tests/engine/planet/`, `tests/game/`, `planet-engine/` and `e2e/`.

## Assumptions

- A-1: Thirty rows are landed; fifty-two are planned. Status: resolved-by-fact `CITY-PLANET-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: Some rows name constants rather than refusals. Status: resolved-by-fact `CITY-PLANET-R001.1`. Decision: STARTER_RECIPE, BIOME_BIAS, ARCHETYPE_BANDS, ARCHETYPE_BIAS and BASE_HABITABILITY stay out of the clauses.
- A-3: The noise-graph rows held backticked refusal codes with prose. Status: resolved-by-fact `CITY-PLANET-R015.1`. Decision: the clauses carry the bare codes NOISE_GRAPH_DIGEST, NOISE_GRAPH_UNSUPPORTED, NOISE_GRAPH_LIMIT, NOISE_GRAPH_MALFORMED, KERNEL_UNAVAILABLE and NOISE_GRAPH_MISMATCH.
- A-4: Two rows hold empty acceptance cells. Status: resolved-by-fact `CITY-PLANET-R003.1`. Decision: their clauses follow the row titles.

## Gap sweep

- crud: `CITY-PLANET-R009.1` (a planet record round-trips through save and load).
- consumers: `CITY-PLANET-R015.4` (the terrain kernel consumes the graphs).
- config: `CITY-PLANET-R015.1` (the graph registry is committed data).
- docs: n/a: the row text names the figures.
- observability: `CITY-PLANET-R015.6` (the verifier records the largest error).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-PLANET-R001.8` (generation stays under 500 ms per system).
- deploy: `CITY-PLANET-R015.5` (the build refuses bad graphs).
- non-goals: n/a: the planet engine never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the pinned WebAssembly binary keeps the floats stable.
- ecosystem-boundaries: none found; the family owns surface generation in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One committed graph registry feeds every terrain sample.

## Alternatives

- Fixed terrain layers in the kernel. Rejected: the committed graphs replace them with one evaluator.
- Runtime graph fetch. Rejected: the registry is committed and digest-pinned.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Fifty-two rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 97 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Seven rollup rows (CITY-PLANET-R001/R003/R004/R005/R006/R007/R009) cited `tests/engine/planet/*.test.ts` files that do not exist (generation, colonization, terraforming, multicolony, solarSystem, spaceView, identity); the children cite the files that do ship, with `(planned)`. Marked the rollup cites `(planned)`. Closed by: CITY-PLANET-R001
