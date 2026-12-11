# CITY-UNIVERSE — Research

## Grounding

- The derivation and read rows: `CITY-UNIVERSE-R001.1` to `CITY-UNIVERSE-R001.3`.
- The star rows: `CITY-UNIVERSE-R002.1` to `CITY-UNIVERSE-R002.5`.
- The planet and moon rows: `CITY-UNIVERSE-R003.1` to `CITY-UNIVERSE-R003.6`.
- The megastructure rows: `CITY-UNIVERSE-R004.1` to `CITY-UNIVERSE-R004.4`.
- The descent and scenery rows: `CITY-UNIVERSE-R005.1` and `CITY-UNIVERSE-R005.2`.
- The Arbora reads behind the universe: `CITY-UNIVERSE-R001.2` cites the ops rows.

## Assumptions

- A-1: The whole family is planned; no source file exists yet. Status: resolved-by-fact `CITY-UNIVERSE-R001.1`. Decision: the clauses state the specified behaviour until the owning change lands.
- A-2: The descent row names its refusal codes. Status: resolved-by-fact `CITY-UNIVERSE-R005.1`. Decision: the clauses carry `ILLEGAL_DESCENT` and `SCOPE_REQUIRED` verbatim.

## Gap sweep

- crud: `CITY-UNIVERSE-R002.5` (the systems list groups and re-ranks).
- consumers: `CITY-UNIVERSE-R003.6` (the commons planet feeds the entry view).
- config: n/a: the family holds no knob; the fixtures carry the data.
- docs: n/a: the row text and the contracts name the figures.
- observability: `CITY-UNIVERSE-R005.2` (the legend lists every scenery key).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-UNIVERSE-R001.3` (two replays stay equal and cheap).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the universe is a reading, not a sky simulation.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; the Arbora reads cite the ops rows in the row text only.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the universe engine in this repository only.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: The reads stay the closed set in `operations.json`; an operation outside the set never runs.

## Alternatives

- A live read per star. Rejected: the universe reads one closed set of Arbora operations.
- Provenance as metadata. Rejected: every star names its source machine in the derivation.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The whole family is planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 25 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 5 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-UNIVERSE-R001. Closed by: CITY-UNIVERSE-R001
