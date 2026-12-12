# CITY-NPC — Research

## Grounding

- The governor rows: `CITY-NPC-R001.1` to `CITY-NPC-R001.8`.
- The behaviour-tree rows: `CITY-NPC-R002.1` to `CITY-NPC-R002.9`.
- The perception rows: `CITY-NPC-R003.1` to `CITY-NPC-R003.7`.
- The alert and flee rows: `CITY-NPC-R004.1` to `CITY-NPC-R004.14`.
- The emotion rows: `CITY-NPC-R005.1` to `CITY-NPC-R005.7`.
- The memory and trust rows: `CITY-NPC-R006.1` to `CITY-NPC-R006.8`.
- The faction rows: `CITY-NPC-R007.1` to `CITY-NPC-R007.5`.
- The dialogue rows: `CITY-NPC-R008.1` to `CITY-NPC-R008.14`.
- The bark and radio rows: `CITY-NPC-R009.1` to `CITY-NPC-R009.7`.
- The command and companion rows: `CITY-NPC-R010.1` to `CITY-NPC-R010.14`.
- The combat rows: `CITY-NPC-R011.1` to `CITY-NPC-R011.12`.
- The task rows: `CITY-NPC-R012.1` to `CITY-NPC-R012.6`.
- The day-plan rows: `CITY-NPC-R013.1` to `CITY-NPC-R013.12`.
- The re-plan rows: `CITY-NPC-R014` and `CITY-NPC-R015`.
- The spawn and visibility rows: `CITY-NPC-R016.1` to `CITY-NPC-R016.10`.
- The tag and inventory rows: `CITY-NPC-R017.1` to `CITY-NPC-R017.11`.
- The fifty-eight built rows ground in their bound suites under `tests/game/ai-behavior-tree/`, `tests/game/ai-perception/`, `tests/game/npc/`, `tests/game/dialogue-trees/` and `tests/engine/npc/`, for example `CITY-NPC-R002.1` and `CITY-NPC-R017.9`.
- The planned suites carry `CITY-NPC-R001.1` to `CITY-NPC-R017.11` under `tests/engine/npc/` and `e2e/npc.browser.ts`.

## Assumptions

- A-1: Fifty-eight rows are landed; eighty-eight are planned. Status: resolved-by-fact `CITY-NPC-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The machine rows name error classes rather than codes. Status: resolved-by-fact `CITY-NPC-R004.1`. Decision: ILLEGAL_ALERT_TRANSITION, ILLEGAL_EMOTION_TRANSITION, ILLEGAL_COVER_TRANSITION, ILLEGAL_TASK_TRANSITION, ILLEGAL_SLEEP_TRANSITION and ILLEGAL_TRADE_TRANSITION stand in for the class names.
- A-3: Two rows name refusal codes outside the acceptance cell. Status: resolved-by-fact `CITY-NPC-R001.4`. Decision: UNKNOWN_DECISION and NO_ROUTE carry into their clauses.
- A-4: The escort protection row binds the follow case. Status: resolved-by-fact `CITY-NPC-R010.9`. Decision: the clause states the protection behaviour the bound case exercises.

## Gap sweep

- crud: `CITY-NPC-R006.1` (a memory store round-trips remember and recall).
- consumers: `CITY-NPC-R001.7` (the citizen step consumes the governor).
- config: `CITY-NPC-R007.1` (faction data is committed definitions).
- docs: n/a: the row text names the figures.
- observability: `CITY-NPC-R009.6` (barks and radios report captions and cues).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-NPC-R013.11` (2000 citizens step under 1 ms).
- deploy: n/a: the family ships in the package build.
- non-goals: `CITY-NPC-R001.6` (the rules governor stays the baseline fallback by design).

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns citizen behaviour in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One seeded RNG feeds choice, gossip and day-plan randomness.

## Alternatives

- Per-citizen randomness streams. Rejected: one seeded RNG keeps replays equal.
- Implicit state machines for alertness and emotion. Rejected: explicit machines make illegal pairs raise.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Eighty-eight rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 161 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 16 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-NPC-R001. Closed by: CITY-NPC-R001
