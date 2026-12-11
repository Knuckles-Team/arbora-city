# CITY-MULTISCALE — Research

## Grounding

- The frame rows: `CITY-MULTISCALE-R001.1` to `CITY-MULTISCALE-R001.7`.
- The ship frame and journey rows: `CITY-MULTISCALE-R002.1` to `CITY-MULTISCALE-R003.4`.
- The transition and budget rows: `CITY-MULTISCALE-R004.1` to `CITY-MULTISCALE-R006.3`.
- The catalog boundary rows: `CITY-MULTISCALE-R007.1` to `CITY-MULTISCALE-R007.3`.
- The orbital rows: `CITY-MULTISCALE-R008.1` to `CITY-MULTISCALE-R008.6`.
- The bound suites carry `CITY-MULTISCALE-R001.1` to `CITY-MULTISCALE-R009.2` under `tests/engine/travel/` and `e2e/`.

## Assumptions

- A-1: The whole family is planned; no source file exists yet. Status: resolved-by-fact `CITY-MULTISCALE-R001.1`. Decision: the clauses state the specified behaviour until the owning change lands.
- A-2: The frame ranges and orbital figures come from the row fixtures. Status: resolved-by-fact `CITY-MULTISCALE-R008.3`. Decision: the clauses carry the stated figures verbatim.

## Gap sweep

- crud: `CITY-MULTISCALE-R003.3` (journeys start, arrive and abort).
- consumers: `CITY-MULTISCALE-R009.1` (the sim step consumes the frame tree).
- config: n/a: the family holds no knob; the fixtures carry the figures.
- docs: n/a: the row text names the figures.
- observability: `CITY-MULTISCALE-R009.2` (the proof reports IDs, loads and frame times).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-MULTISCALE-R005.1` (the star map stays within the frame budget).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: travel never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the travel engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every frame handoff conserves world pose and identity.

## Alternatives

- A single global frame. Rejected: each scale owns its frame with camera-relative offsets.
- Per-zoom loads. Rejected: geometry streams and no load overlay appears.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The whole family is planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 46 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 9 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-MULTISCALE-R001. Closed by: CITY-MULTISCALE-R001
