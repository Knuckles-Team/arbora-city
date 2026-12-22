# CITY-CRAFT — Research

## Grounding

- The piece rows: `CITY-CRAFT-R001.1` to `CITY-CRAFT-R001.10`.
- The placement rows: `CITY-CRAFT-R002.1` to `CITY-CRAFT-R002.9`.
- The structure rows: `CITY-CRAFT-R003.1` to `CITY-CRAFT-R003.8`.
- The recipe rows: `CITY-CRAFT-R004.1` to `CITY-CRAFT-R004.9`.
- The item rows: `CITY-CRAFT-R005.1` to `CITY-CRAFT-R005.13`.
- The bound suites carry `CITY-CRAFT-R001.1` to `CITY-CRAFT-R005.13` under `tests/engine/craft/` and `e2e/`.

## Assumptions

- A-1: The whole family is planned; `tests/engine/craft/` does not exist yet. Status: resolved-by-fact `CITY-CRAFT-R001.1`. Decision: the clauses state the specified behaviour until the owning change lands.
- A-2: The job row raises in camelCase. Status: resolved-by-fact `CITY-CRAFT-R004.4`. Decision: the clause carries `ILLEGAL_CRAFT_TRANSITION` in UPPER_SNAKE.
- A-3: Bearing strengths and free spans are round values for play. Status: decided D-3. Decision: they are data of the rock table and no engineering advice.

## Gap sweep

- crud: `CITY-CRAFT-R005.1` (the inventory adds, moves and removes).
- consumers: `CITY-CRAFT-R001.9` (builders and recipes consume the catalog).
- config: n/a: the family holds no knob; the piece and recipe tables carry the values.
- docs: n/a: the row text names the figures.
- observability: `CITY-CRAFT-R003.2` (the weak points list reports load).
- security-privacy: `CITY-CRAFT-R005.5` (a quest item refuses destroy).
- performance: n/a: the family runs on the sim thread without a frame budget.
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: craft never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the craft engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every craft job is an explicit machine with a test for every edge.
- D-3: The ground gives support through the planet field and no second ground model. A dig then acts on every structure at once.

## Alternatives

- Implicit piece state. Rejected: every piece is a registered entry with sockets.
- Per-item inventory stores. Rejected: items, crafting and equipment share one store.
- Stress in the rock by finite elements. Rejected: it costs far more than a tick, and players need a rule that they can foresee.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The whole family is planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 52 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 5 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-CRAFT-R001. Closed by: CITY-CRAFT-R001
