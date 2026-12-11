# CITY-WARP — Research

## Grounding

- The profile rows: `CITY-WARP-R001.1` to `CITY-WARP-R001.4`.
- The effect rows: `CITY-WARP-R002.1` to `CITY-WARP-R006.2`.
- The link and drive rows: `CITY-WARP-R007.1` to `CITY-WARP-R007.5`.
- The fuel rows: `CITY-WARP-R008.1` to `CITY-WARP-R008.4`.
- The gate and wormhole rows: `CITY-WARP-R009.1` to `CITY-WARP-R011.4`.
- The wiring rows: `CITY-WARP-R012.1` to `CITY-WARP-R012.2`.
- The bound suites carry `CITY-WARP-R001.1` to `CITY-WARP-R012.2` under `tests/engine/warp/` and `e2e/`.

## Assumptions

- A-1: Seven rows are landed; thirty-seven are planned. Status: resolved-by-fact `CITY-WARP-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The drive and gate machines raise on illegal pairs without naming a code. Status: resolved-by-fact `CITY-WARP-R007.4`. Decision: those clauses carry none until a row names one.
- A-3: The refusal codes are the bare codes the rows name. Status: resolved-by-fact `CITY-WARP-R007.5`. Decision: the clauses carry NO_LINK, OUT_OF_FUEL, WARP_IN_ATMOSPHERE, WARP_TOO_CLOSE, WARP_ABOVE_CAP, FUEL_KIND_MISMATCH and JUMP_GATE_UNPAIRED.

## Gap sweep

- crud: `CITY-WARP-R010.1` (a gate is placed, paired, worn and repaired).
- consumers: `CITY-WARP-R012.1` (the render state consumes the warp factor).
- config: `CITY-WARP-R003.1` (the effect toggle is a setting).
- docs: n/a: the row text names the figures.
- observability: `CITY-WARP-R011.4` (the transit risk reads from seeded runs).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-WARP-R006.2` (the mobile frame budget holds at 1000x).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: warp never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the warp engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One link model serves every way between stars.

## Alternatives

- Per-factor streak shaders. Rejected: one profile curve scales the streaks and shifts.
- A planar warp pass. Rejected: one full-screen pass samples at most 6 textures.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Thirty-seven rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 56 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 12 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-WARP-R001. Closed by: CITY-WARP-R001
