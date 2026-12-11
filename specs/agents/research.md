# CITY-AGENTS — Research

## Grounding

- The roster rows: `CITY-AGENTS-R001.1` to `CITY-AGENTS-R001.3`.
- The routine and task rows: `CITY-AGENTS-R003.1` to `CITY-AGENTS-R004.3`.
- The built trip row: `src/engine/agents/steps.ts:42` (planInhabitantTrip) and `src/engine/agents/steps.ts:49` (the feed line).
- The bound trip test: `tests/engine/agents/steps.test.ts:25`.
- The degradation row: `CITY-AGENTS-R011` and the no-harm row: `CITY-AGENTS-R012`.

## Assumptions

- A-1: Twenty-one rows are planned; only the trip row is landed. Status: resolved-by-fact `src/engine/agents/steps.ts:42`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: `AGENT_STATES` and `CLIP_SET` are declared list names, not refusal codes. Status: resolved-by-fact `CITY-AGENTS-R012`. Decision: those rows state no refusal codes.

## Gap sweep

- crud: `CITY-AGENTS-R001.1` (the roster adds and removes citizens on snapshots).
- consumers: `CITY-AGENTS-R014` (the inspector consumes the roster facts).
- config: n/a: the family holds no knob; the fixtures carry the data.
- docs: n/a: the row text and the contracts name the figures.
- observability: `CITY-AGENTS-R011` (the badge reads `DEGRADED` and `LIVE`).
- security-privacy: `CITY-AGENTS-R005.2` (memory reads are cut and never written).
- performance: `CITY-AGENTS-R008` (the crowd stays scenery at 200 members).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: inhabitants never fight, flee or harm.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the no-harm rule of `CITY-AGENTS-R012`.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code and no name-keyed branch.
- ecosystem-boundaries: none found; the family owns the agents engine in this repository only.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Dialogue is the run output; no invented dialogue path exists.

## Alternatives

- An invented dialogue path. Rejected: the reply equals the stubbed run output byte for byte.
- Combat states for conflict. Rejected: the state and clip sets match the declared no-harm lists.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Twenty-one rows are planned; only the trip row is landed. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 27 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 5 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-AGENTS-R001. Closed by: CITY-AGENTS-R001
