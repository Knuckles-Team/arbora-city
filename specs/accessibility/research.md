# CITY-ACCESS — Research

Findings that support the decisions in [plan.md](plan.md).

## Grounding

- The motion policy and its two presets: `src/engine/access/motion.ts:64`.
- The runtime wiring that feeds the mount option: `src/engine/core/runtime.ts:303`.
- The bound test that asserts the calm presentation and the equal digests: `tests/engine/access/motion.test.ts:78`.
- The encoding table the colour row extends: `src/engine/core/encoding.ts:27`.
- The panel module that carries the aria attributes: `src/engine/core/ui.ts:137`.
- The rollup row `CITY-ACCESS-R001` holds the family. Its eight children deliver motion, colour, captions, screen-reader text, keyboard, settings, wiring and browser proof.

## Assumptions

- A-1: Only the motion row is landed; the other seven rows are planned. Status: resolved-by-fact `src/engine/access/motion.ts:64`. Decision: the planned rows keep their specified behaviour and their clauses describe it until the owning change lands.
- A-2: The policy never reaches the simulation. Status: resolved-by-fact `tests/engine/access/motion.test.ts:140`. Decision: the digests are asserted equal with the policy on or off.

## Gap sweep

- crud: `CITY-ACCESS-R001.6` (the settings panel persists three toggles and one text size).
- consumers: `CITY-ACCESS-R001.7` (the runtime wires the settings to every consumer).
- config: `CITY-ACCESS-R001.6` (the settings panel holds the toggles and the HUD text size).
- docs: n/a: the panels are the product and the row text names their attributes.
- observability: n/a: the family changes presentation and emits no metrics.
- security-privacy: n/a: the family holds no private data and ships no secrets.
- performance: `CITY-ACCESS-R001.1` (reduced motion calms the moving presentations).
- deploy: n/a: the family ships in the package build and the release family owns the artifact.
- non-goals: n/a: the simulation stays untouched and the digests prove it.

## Contradictions

- same-repo: none found; the eight children agree with the rollup and with `CITY-AVATAR-R002`'s camera behaviour.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the engine and embed rules hold and no row touches the simulation.
- ecosystem-boundaries: none found; the family owns the engine and the embed page only.

## Alternatives

- A per-presentation motion flag beside one policy. Rejected: one policy resolves the three sources once and every consumer reads it.
- Colour-only status with a tooltip. Rejected: every state needs a glyph and a text label beside the colour.
- Canvas-drawn HUD text. Rejected: every panel is DOM so a screen reader can read it.
- Pointer-only selection. Rejected: arrows and Enter select without a pointer.

## Decisions

- D-1: One motion policy resolves the query, the mount option and the setting once at mount.
- D-2: The planned rows keep their specified clauses until the owning change lands.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Only the motion row is landed; the other seven rows are planned. Closed by: decided D-2.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 9 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked all of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 1 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-ACCESS-R001. Closed by: CITY-ACCESS-R001
