# CITY-HUD — Research

## Grounding

- The panel rows: `CITY-HUD-R001` to `CITY-HUD-R007`.
- The world-anchored rows: `CITY-HUD-R008` to `CITY-HUD-R014`.
- The minimap family: `CITY-HUD-R015.1` to `CITY-HUD-R015.6`.
- The overlay rows: `CITY-HUD-R016` to `CITY-HUD-R031`.
- The layout and stack rows: `CITY-HUD-R032` and `CITY-HUD-R033`.
- The bound suites carry `CITY-HUD-R001` to `CITY-HUD-R033` under `tests/engine/hud/` and `tests/game/`.

## Assumptions

- A-1: The whole family is planned; no source file exists yet. Status: resolved-by-fact `CITY-HUD-R001`. Decision: the clauses state the specified behaviour until the owning change lands.

## Gap sweep

- crud: `CITY-HUD-R015.3` (waypoints are placed and removed).
- consumers: `CITY-HUD-R015.5` (the render loop consumes the world snapshot).
- config: `CITY-HUD-R023` (the settings overlay saves and restores).
- docs: n/a: the row text names the figures.
- observability: `CITY-HUD-R002` (the activity feed reports events).
- security-privacy: `CITY-HUD-R022` (a filtered word shows as asterisks).
- performance: `CITY-HUD-R015.1` (the draw runs at 10 Hz on a reused canvas).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the HUD never replaces the canvas.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the HUD engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every overlay is an explicit machine and the canvas keeps rendering behind the panels.

## Alternatives

- A screen that replaces the canvas. Rejected: every panel overlays the live view.
- Ambiguous mode labels. Rejected: the badge reads `Simulated` or `Live` and nothing else.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The whole family is planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 39 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 17 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-HUD-R001. Closed by: CITY-HUD-R001
