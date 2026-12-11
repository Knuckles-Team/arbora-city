# CITY-CONTROL — Research

Findings that support the decisions in [plan.md](plan.md), stated in this platform's terms.

## Every write gets a plan

Decision: the source sends `require_plan: true` on every control write, so Arbora previews even an operation that would run without a plan.

- Arbora previews plan-gated operations and destructive tool calls. A non-destructive tool call would otherwise run at once.
- The person's confirmation must cover every action the city starts, so the city asks Arbora for a plan every time.
- Arbora still owns the decision: it mints the plan, binds it to the operation and arguments, and refuses a mismatched or expired plan.
- Rejected: a confirm dialog with no plan. The city would then decide that the person agreed; Arbora would have no record binding the agreement to the call.
- Rejected: one confirm path per panel. One machine and one dialog keep focus, expiry and refusals identical everywhere.

## The alert level is an encoding

Decision: a fixed count rule over a 15-minute window of `security_audit` and `alert` events, with a slow fall.

- The level shows how much the security stream reports; it chooses nothing and starts nothing, like the fire size of an alert.
- A slow fall of one level per 5 minutes keeps the meter from flickering after a burst.
- The thresholds are starting defaults; a measurement of real stream rates replaces them.
- Rejected: a score of the person. The city has no combat and no wanted state; the threat belongs to the system.
- Rejected: computing a risk verdict in the city. A verdict is a decision, which belongs to the engine.

## Ride-along

Decision: riding a run's bus is a camera and avatar state; the bus stays driven by data.

- The run's route and timing come from its events, so the person watches real work without changing it.

## Grounding

- The action machine: `src/engine/control/actionMachine.ts` and `CITY-CONTROL-R001.1`.
- The observation read: `src/engine/control/observe.ts:84`.
- The approvals and proposals: `src/engine/control/approvals.ts`, `src/engine/control/proposals.ts` and `CITY-CONTROL-R002.2` to `CITY-CONTROL-R002.3`.
- The player surface and verbs: `src/engine/control/playerCommands.ts` and `CITY-CONTROL-R004.2`.
- The voice rows: `src/engine/control/voiceInput.ts`, `src/engine/control/voiceCommands.ts` and `CITY-CONTROL-R005.1` to `CITY-CONTROL-R005.5`.
- The parity gate: `CITY-CONTROL-R006`.
- The refusal texts feed `CITY-CONTROL-R001.3` from `src/engine/control/refusals.json`.

## Assumptions

- A-1: Twenty-five rows are landed; three are planned. Status: resolved-by-fact `src/engine/control/observe.ts:84`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The machine row names its refusal in camelCase. Status: resolved-by-fact `CITY-CONTROL-R001.1`. Decision: the clause carries `ILLEGAL_CONTROL_TRANSITION` in UPPER_SNAKE.

## Gap sweep

- crud: `CITY-CONTROL-R002.2` (approvals are listed and decided in place).
- consumers: `CITY-CONTROL-R004.6` (the interface, replay and host consume one surface).
- config: n/a: the family holds no knob; the capability carries the switch.
- docs: n/a: the row text and the refusal texts name the figures.
- observability: `CITY-CONTROL-R003.3` (the alert level shows the security stream).
- security-privacy: `CITY-CONTROL-R004.1` (the observation returns only what the player may see).
- performance: `CITY-CONTROL-R004.7` (the two routes reach equal state).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: no control action harms an entity.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the no-combat rule of `CITY-CONTROL-R001.3`.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the city decides nothing and Arbora authorizes every action.
- ecosystem-boundaries: none found; the family owns the control engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: The city keeps no audio; the host supplies speech and the city keeps the transcript.

## Alternatives

- A city-side combat action. Rejected: no action harms an entity and no catalog form matches a weapon.
- Audio in the city. Rejected: only the transcript arrives and no buffer reaches any module.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Three rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 33 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 7 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-CONTROL-R001. Closed by: CITY-CONTROL-R001
