# CITY-PROGRESSION — Research

## Grounding

- The mission rows: `CITY-PROGRESSION-R001.1` to `CITY-PROGRESSION-R001.7`.
- The XP rows: `CITY-PROGRESSION-R002.1` to `CITY-PROGRESSION-R002.8`.
- The achievement rows: `CITY-PROGRESSION-R003.1` to `CITY-PROGRESSION-R003.7`.
- The challenge rows: `CITY-PROGRESSION-R004.1` to `CITY-PROGRESSION-R004.8`.
- The ladder rows: `CITY-PROGRESSION-R005.1` to `CITY-PROGRESSION-R005.7`.
- The tutorial rows: `CITY-PROGRESSION-R006.1` to `CITY-PROGRESSION-R006.7`.
- The bound suites carry `CITY-PROGRESSION-R001.1` to `CITY-PROGRESSION-R007` under `tests/engine/progression/` and `e2e/`.

## Assumptions

- A-1: The whole family is planned; no source file exists yet. Status: resolved-by-fact `CITY-PROGRESSION-R001.1`. Decision: the clauses state the specified behaviour until the owning change lands.
- A-2: The machine rows raise in camelCase. Status: resolved-by-fact `CITY-PROGRESSION-R006.1`. Decision: the clauses carry `ILLEGAL_MISSION_TRANSITION` and `ILLEGAL_TUTORIAL_TRANSITION` in UPPER_SNAKE.

## Gap sweep

- crud: `CITY-PROGRESSION-R001.4` (the board lists and tracks missions).
- consumers: `CITY-PROGRESSION-R007` (one stream feeds every system).
- config: `CITY-PROGRESSION-R002.2` (the level curve is data).
- docs: n/a: the row text names the figures.
- observability: `CITY-PROGRESSION-R002.4` (the level history is kept).
- security-privacy: n/a: the family holds no private data.
- performance: n/a: the family runs on the sim thread without a frame budget.
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: progression never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the progression engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every lifecycle is an explicit machine with a test for every edge.

## Alternatives

- Implicit mission state. Rejected: missions and the tutorial are explicit machines.
- Server-authoritative ranking. Rejected: the ladder rule is fixed data.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The whole family is planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 51 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 6 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-PROGRESSION-R001. Closed by: CITY-PROGRESSION-R001
