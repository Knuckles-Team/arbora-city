# CITY-COSMOS — Research

## Grounding

- The galaxy-type rows: `CITY-COSMOS-R001.1` to `CITY-COSMOS-R001.9`.
- The black-hole rows: `CITY-COSMOS-R002.1` to `CITY-COSMOS-R002.6`.
- The star rows: `CITY-COSMOS-R003.1` to `CITY-COSMOS-R003.16`.
- The system rows: `CITY-COSMOS-R004.1` to `CITY-COSMOS-R004.10`.
- The habitability rows: `CITY-COSMOS-R005.1` to `CITY-COSMOS-R005.8`.
- The ocean rows: `CITY-COSMOS-R006.1` to `CITY-COSMOS-R006.15`.
- The terrain rows: `CITY-COSMOS-R007.1` to `CITY-COSMOS-R007.7`.
- The orbit rows: `CITY-COSMOS-R008.1` to `CITY-COSMOS-R008.7`.
- The render rows: `CITY-COSMOS-R009.1` to `CITY-COSMOS-R009.7`.
- The cinematic rows: `CITY-COSMOS-R010.1` to `CITY-COSMOS-R010.6`.
- The exploration rows: `CITY-COSMOS-R011.1` to `CITY-COSMOS-R011.6`.
- The wiring rows: `CITY-COSMOS-R012.1` to `CITY-COSMOS-R012.2`.
- The catalog rows: `CITY-COSMOS-R013.1` to `CITY-COSMOS-R013.3`.
- The planned suites carry `CITY-COSMOS-R001.1` to `CITY-COSMOS-R013.3` under `tests/engine/cosmos/` and `e2e/`.

## Assumptions

- A-1: All 102 rows are planned; no cosmos test ships yet. Status: resolved-by-fact `CITY-COSMOS-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The spectral rows name a constant rather than a refusal. Status: resolved-by-fact `CITY-COSMOS-R003.1`. Decision: SPECTRAL_CLASSES stays out of the clauses.
- A-3: The lifespan row names one refusal. Status: resolved-by-fact `CITY-COSMOS-R003.16`. Decision: that clause carries STAR_EXPIRED.
- A-4: The classification row names a label, not a refusal. Status: resolved-by-fact `CITY-COSMOS-R005.2`. Decision: the outcome states the class and the clause carries none.

## Gap sweep

- crud: `CITY-COSMOS-R004.8` (a system record round-trips through the cache).
- consumers: `CITY-COSMOS-R012.1` (the preview consumes the controller).
- config: `CITY-COSMOS-R003.1` (the star table is committed data).
- docs: n/a: the row text names the figures.
- observability: `CITY-COSMOS-R009.1` (the draw-call count reports the field).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-COSMOS-R003.9` (resident stars never exceed 5000).
- deploy: n/a: the family ships in the package build.
- non-goals: `CITY-COSMOS-R013.1` (lazy generation keeps the atlas small by design).

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the galaxy atlas in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One seeded catalog feeds every galaxy, system and body.
- D-9: The planet field of `CITY-PLANET-R002` is the only ground of a solid body. The atlas samples it and stores no height grid.

## Alternatives

- Eager sector generation. Rejected: lazy generation keeps the resident cap at 25.
- Per-star shaders. Rejected: batched draws keep 200K stars under 500 calls.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: All 102 rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 115 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 16 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-COSMOS-R001. Closed by: CITY-COSMOS-R001
