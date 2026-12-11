# CITY-EMPIRE — Research

Findings that shape the governors of [plan.md](plan.md). Nothing here is a runtime requirement; a requirement lives in [requirements.md](requirements.md). Confidence labels: arithmetic means computed from a formula, reasoning means argued from the rows, estimate means an unmeasured design guess.

## Reward terms for offline calibration

The colony governor ships as a fixed table of int8 weights, trained offline in the seeded headless runner on synthetic scenarios. These are the terms of the training objective, with their weights. They are a calibration objective for that offline run and never run in the game.

| Term | Weight |
|---|---|
| Population growth | 2.0 |
| Food surplus | 1.0 |
| Material surplus | 0.8 |
| Defence | 1.5 |
| Happiness | 1.0 |
| Expansion | 0.5 |
| Diversity | 0.3 |

The candidate inputs for a later widening of the colony governor are the threat level, the season, relations with neighbours, the ratio of infrastructure, and the trend over the last 4 ticks of growth, food, materials and energy. The inputs of the citizen layer today (food, housing, jobs, safety, leisure, night, unrest, reserve) hold no trend.

## Rejected design: online learning per settlement

A study proposed one actor network per settlement (32 inputs, three hidden layers of 64 units, 10 softmax outputs), a shared critic, and online policy-gradient training with clipping, a discount of 0.99 and rollouts of 100 ticks. It is rejected for these reasons.

- **Replay.** The simulation must give equal digests from a seed and an input log. Online learning samples actions, runs floating-point back-propagation and changes weights every 100 ticks; none of that replays across engines unless every weight update is logged as an input.
- **Saves.** Float32 weights for one such actor are about 44 KB, about 110 KB as JSON. Ten settlements pass 1.1 MB, more than half of the 2,000,000-character cap of `CITY-RUNTIME-R003.1`. The fixed int8 table is shared by every settlement and adds nothing per settlement.
- **Cost against need.** The actor has about 11,000 parameters, 60 times the 186 of the citizen network, and inference is not the constraint; replay, saves and complexity are.
- **A critic that only trains.** The shared critic grows with the settlement count and exists only for training, which the product does not do on a phone.
- **No evidence of benefit.** The tests of the old governor asserted only that outputs lie between 0 and 1 and sum to 1; "a starving settlement gets more food priority" asserted a range, not an ordering.
- **A muddled output vector.** The 10 priorities overlap (trade and build-trade, research and build-technology, and infrastructure including ports and trade).

If learning is ever wanted, train offline in the seeded headless runner and ship the int8 table, as the empire plan states. The deterministic mapping from priorities to allocation, with terrain modifiers (more food from forest, more defence from mountain), is the shape of the empire allocator and matches `allocateGoals` of `CITY-NPC-R001.2`.

## Grounding

- The governance and satisfaction rows: `CITY-EMPIRE-R001.1` to `CITY-EMPIRE-R002.4`.
- The policy rows: `CITY-EMPIRE-R003.1` to `CITY-EMPIRE-R003.4`.
- The diplomacy rows: `CITY-EMPIRE-R004.1` to `CITY-EMPIRE-R004.5`.
- The evolution and colony rows: `CITY-EMPIRE-R005.1` to `CITY-EMPIRE-R006.3`.
- The economy rows: `CITY-EMPIRE-R007.1` to `CITY-EMPIRE-R007.6`.
- The event rows: `CITY-EMPIRE-R008.1` to `CITY-EMPIRE-R008.7`.
- The megastructure rows: `CITY-EMPIRE-R009.1` to `CITY-EMPIRE-R009.7`.
- The news rows: `CITY-EMPIRE-R010.1` to `CITY-EMPIRE-R010.6`.
- The two sections above calibrate `CITY-EMPIRE-R005.1` with the offline int8 governor table.

## Assumptions

- A-1: All 49 rows are planned; no empire test ships yet. Status: resolved-by-fact `CITY-EMPIRE-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The economy, event, megastructure and news rows hold empty acceptance cells. Status: resolved-by-fact `CITY-EMPIRE-R007.1`. Decision: their clauses follow the row titles; the owning change fills the cells.
- A-3: No row names a refusal code. Status: resolved-by-fact `CITY-EMPIRE-R001.2`. Decision: every clause carries none until a row names a code.

## Gap sweep

- crud: `CITY-EMPIRE-R006.1` (a colony record round-trips through save and load).
- consumers: `CITY-EMPIRE-R007.5` (the step feeds markets, routes and roles).
- config: `CITY-EMPIRE-R001.1` (the governance model table is data).
- docs: n/a: the row text names the figures.
- observability: `CITY-EMPIRE-R003.3` (the policy history timeline reports outcomes).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-EMPIRE-R007.6` (the trader runs a route in the browser).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the empire never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the empire simulation in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One economy step drives markets, events, megastructures and the news desk.

## Alternatives

- Online learning per settlement. Rejected: the section above records why the fixed int8 table wins.
- Per-colony price tables. Rejected: one market per system with shared arbitrage keeps the economy small.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: All 49 rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 59 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Four rollup rows (CITY-EMPIRE-R007..R010) cited `e2e/empire/*.browser.ts` tests under a directory that does not exist; the children cite `tests/engine/empire/*` with `(planned)`. Marked the rollup e2e cites `(planned)`. Closed by: CITY-EMPIRE-R007
