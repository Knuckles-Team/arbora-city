# CITY-CHARACTER — Research

## Grounding

- The traits pick: `src/engine/character/traits.ts:42` (pickTraits).
- The trait modifiers: `src/engine/character/traits.ts:62` (traitModifier).
- The refusal codes of the pick: `src/engine/character/traits.ts:31`.
- The bound traits test: `tests/engine/character/traits.test.ts:16`.
- The rows `CITY-CHARACTER-R005` and `CITY-CHARACTER-R006` hold the landed part of the family.

## Assumptions

- A-1: Only the traits rows are landed; the other seventeen rows are planned. Status: resolved-by-fact `src/engine/character/traits.ts:42`. Decision: the planned rows keep their specified behaviour and their clauses describe it until the owning change lands.
- A-2: The profile rows refuse an unknown icon and an overfull list without naming a code. Status: resolved-by-fact CITY-CHARACTER-R010. Decision: the clauses state no refusal codes until the owning change declares them.

## Gap sweep

- crud: `CITY-CHARACTER-R008` (the character saves with the colony and loads equal).
- consumers: `CITY-CHARACTER-R001.6` (the creator builds the mayor the world uses).
- config: n/a: the family holds no knob; the catalog entries carry the parts.
- docs: n/a: the row text and the contracts name the numbers.
- observability: n/a: the family changes character state and emits no metrics.
- security-privacy: `CITY-CHARACTER-R011` (players can be blocked and their messages drop).
- performance: `CITY-CHARACTER-R007` (characters keep their look at every scale within budgets).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the traits are modifiers, not a personality simulation.

## Contradictions

- same-repo: none found; the rows agree with the rollup and with the skeleton of `CITY-AVATAR-R014.2`.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the engine holds no network code and no name-keyed branch.
- ecosystem-boundaries: none found; the family owns the character engine and the kit catalog entries.

## Decisions

- D-1: The traits rows land first; the planned rows keep their specified clauses.
- D-2: A row that refuses without a declared code states no refusal codes until the owning change declares them.

## Alternatives

- A personality simulation behind the traits. Rejected: the traits are simple modifiers and deterministic by row.
- Uploaded profile images. Rejected: the portrait is captured from the preview and uploads are not accepted.
- Free-form name symbols. Rejected: validation accepts letters, single spaces and hyphens only.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Only the traits rows are landed; the other seventeen rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 20 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 1 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-CHARACTER-R001. Closed by: CITY-CHARACTER-R001
