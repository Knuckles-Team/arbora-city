# CITY-DRIVING — Research

## Grounding

- The profile rows: `CITY-DRIVING-R001.1` to `CITY-DRIVING-R001.5`.
- The physics rows: `CITY-DRIVING-R002.1` to `CITY-DRIVING-R002.7`.
- The damage rows: `CITY-DRIVING-R003.1` to `CITY-DRIVING-R003.8`.
- The garage rows: `CITY-DRIVING-R004.1` to `CITY-DRIVING-R004.6`.
- The traffic rows: `CITY-DRIVING-R005.1` to `CITY-DRIVING-R005.5`.
- The racing rows: `CITY-DRIVING-R006.1` to `CITY-DRIVING-R006.5`.
- The visual rows: `CITY-DRIVING-R007.1` to `CITY-DRIVING-R007.7`.
- The sound rows: `CITY-DRIVING-R008.1` to `CITY-DRIVING-R008.5`.
- The drivetrain rows: `CITY-DRIVING-R009.1` to `CITY-DRIVING-R009.7`.
- The fuel rows: `CITY-DRIVING-R010.1` to `CITY-DRIVING-R010.6`.
- The engine, door, interior, theft and customization rows: `CITY-DRIVING-R011` to `CITY-DRIVING-R015.5`.
- The radio, flip, boat, helicopter, motorcycle and emergency rows: `CITY-DRIVING-R016` to `CITY-DRIVING-R021.7`.
- `tests/game/driving/tuning.test.ts` exists and grounds `CITY-DRIVING-R009.7`.
- The planned suites carry `CITY-DRIVING-R001.1` to `CITY-DRIVING-R021.7` under `tests/game/driving/` and `e2e/driving.browser.ts`.

## Assumptions

- A-1: One hundred nine rows are planned; one row is landed. Status: resolved-by-fact `CITY-DRIVING-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The engine machine names INOPERABLE as a refusal. Status: resolved-by-fact `CITY-DRIVING-R011`. Decision: INOPERABLE is a single-word token, so the clause carries NO_FUEL only and INOPERABLE stays out.
- A-3: The refuel and boat-throttle rows refuse without naming a code. Status: resolved-by-fact `CITY-DRIVING-R010.4`. Decision: their clauses carry none.

## Gap sweep

- crud: `CITY-DRIVING-R004.3` (saved damage and fuel round-trip through spawn).
- consumers: `CITY-DRIVING-R009.7` (the engine wheeled controller consumes the tuning).
- config: `CITY-DRIVING-R001.1` (the vehicle profile table is committed data).
- docs: n/a: the row text names the figures.
- observability: `CITY-DRIVING-R008.5` (audio cues report to the bus).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-DRIVING-R005.4` (ten vehicles hold the frame budget).
- deploy: n/a: the family ships in the package build.
- non-goals: `CITY-DRIVING-R016` (the radio never blocks driving).

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns vehicle behaviour in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One VehicleTuning record feeds the engine wheeled controller and no TypeScript force runs beside it.

## Alternatives

- TypeScript tyre forces beside the controller. Rejected: the engine wheeled controller owns wheel forces.
- Per-vehicle audio voices. Rejected: cues ride the shared audio bus.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: One hundred nine rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 128 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 18 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-DRIVING-R001. Closed by: CITY-DRIVING-R001
