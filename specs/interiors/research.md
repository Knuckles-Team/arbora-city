# CITY-INTERIORS — Research

## Grounding

- The room generation: `src/game/buildings/interiors/rooms.ts:28` and `CITY-INTERIORS-R004.1`.
- The door rows: `src/game/buildings/doors/open.ts:15` and `CITY-INTERIORS-R008.1` to `CITY-INTERIORS-R008.8`.
- The stairs and elevator rows: `CITY-INTERIORS-R005.2` to `CITY-INTERIORS-R005.7`.
- The room type rows: `CITY-INTERIORS-R009.1` to `CITY-INTERIORS-R009.4`.
- The kit and template rows: `CITY-INTERIORS-R001` to `CITY-INTERIORS-R003`.
- The bound suites carry `CITY-INTERIORS-R001` to `CITY-INTERIORS-R009.11` under `tests/game/` and `tests/engine/interiors/`.

## Assumptions

- A-1: Twenty rows are landed; fifteen are planned. Status: resolved-by-fact `src/game/buildings/interiors/rooms.ts:28`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The entry row names its refusal in camelCase. Status: resolved-by-fact `CITY-INTERIORS-R007`. Decision: the clause carries `ILLEGAL_INTERIOR_TRANSITION` in UPPER_SNAKE.

## Gap sweep

- crud: `CITY-INTERIORS-R004.2` (furniture is placed and removed).
- consumers: `CITY-INTERIORS-R008.9` (the door state feeds the room graph).
- config: n/a: the family holds no knob; the templates carry the forms.
- docs: n/a: the row text names the figures.
- observability: n/a: the family emits no metrics of its own.
- security-privacy: `CITY-INTERIORS-R008.3` (doors lock with a key or a code).
- performance: `CITY-INTERIORS-R009.10` (generation runs each stage once).
- deploy: `CITY-INTERIORS-R001` (the kit catalog ships the families).
- non-goals: n/a: interiors never simulate a second building's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the interior engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every entry and door lifecycle is an explicit state machine with a test for every edge.

## Alternatives

- A full interior mesh per building. Rejected: rooms generate from templates and the cutaway look stays checkable.
- Hidden door state. Rejected: the door state gates the room graph and the entry machine.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Fifteen rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 39 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 2 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-INTERIORS-R008. Closed by: CITY-INTERIORS-R008
