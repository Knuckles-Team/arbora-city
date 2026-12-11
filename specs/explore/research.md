# CITY-EXPLORE — Research

## Grounding

- The discovery and survey rows: `CITY-EXPLORE-R001.1` to `CITY-EXPLORE-R002.3`.
- The chart rows: `CITY-EXPLORE-R003.1` to `CITY-EXPLORE-R003.3`.
- The anomaly rows: `CITY-EXPLORE-R004.1` to `CITY-EXPLORE-R004.3`.
- The mining rows: `CITY-EXPLORE-R005.1` to `CITY-EXPLORE-R005.5`.
- The refining and haul rows: `CITY-EXPLORE-R006.1` to `CITY-EXPLORE-R007.3`.
- The wiring and proof rows: `CITY-EXPLORE-R008.1` and `CITY-EXPLORE-R008.2`.

## Assumptions

- A-1: The whole family is planned; no source file exists yet. Status: resolved-by-fact `CITY-EXPLORE-R001.1`. Decision: the clauses state the specified behaviour until the owning change lands.

## Gap sweep

- crud: `CITY-EXPLORE-R001.3` (the catalogue adds entries and saves them).
- consumers: `CITY-EXPLORE-R002.3` (settling consumes the survey scores).
- config: n/a: the family holds no knob; the recipe tables carry the rates.
- docs: n/a: the row text names the figures.
- observability: `CITY-EXPLORE-R003.1` (the charts report the explored space).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-EXPLORE-R008.2` (the frame time stays under 33 ms).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: exploration never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the explore engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every explore loop is an explicit state machine with a test for every edge.

## Alternatives

- Implicit explore state. Rejected: discovery, investigation, mining and haul are explicit machines.
- Free-form market income. Rejected: the payout follows price and fee exactly.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The whole family is planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 34 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 8 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-EXPLORE-R001. Closed by: CITY-EXPLORE-R001
