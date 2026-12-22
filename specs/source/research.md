# CITY-SOURCE — Research

## Grounding

- The interface: `src/source/citySource.ts:223` (CitySource) and `src/source/citySource.ts:40` (SourceCapabilities).
- The schemas and their mismatch: `src/source/schemas.ts:286`.
- The closed list and the plan codes: `src/source/arbora.ts:45` and `src/source/arbora.ts:64`.
- The control plan rule: `src/source/arbora.ts:182` (PLAN_MISSING).
- The transport error codes: `src/source/transport.ts:17`.
- The demo refusal: `src/source/demo/index.ts:70`.
- The planet edit rows: `CITY-SOURCE-R014.1` to `CITY-SOURCE-R014.7`. The provider operations are the rows `ARBORA-FLEET-R160.1` to `ARBORA-FLEET-R160.8`; [the planet note](../planet/cross-package.md) lists all provider rows.
- The bound suites cover `CITY-SOURCE-R001.1` through `CITY-SOURCE-R012` in `tests/source/`.
- The browser proofs bind `CITY-SOURCE-R010.6` in `e2e/source.browser.ts` and `CITY-SOURCE-R011.5` in `e2e/scenarios.browser.ts`.

## Assumptions

- A-1: Eighteen of twenty-three rows are landed. Status: resolved-by-fact `src/source/citySource.ts:223`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The connection row names its refusal in camelCase. Status: resolved-by-fact `CITY-SOURCE-R003`. Decision: the clause carries `ILLEGAL_SOURCE_TRANSITION` in UPPER_SNAKE.
- A-3: The transport codes are single words and the refusal shape needs an underscore. Status: resolved-by-fact `src/source/transport.ts:14`. Decision: the timeout row keeps `TIMEOUT` in its outcome and states no refusal codes.
- A-4: Arbora will serve the five planet operations. Status: decided D-3. Decision: until then the capability `planetEdits` is false, and the edits stay in the local save.

## Gap sweep

- crud: `CITY-SOURCE-R008` (the write previews and confirms).
- consumers: `CITY-SOURCE-R012` (the engine modules consume the injected source).
- config: `CITY-SOURCE-R001.3` (the closed operation list is the config).
- docs: n/a: the row text and the contracts name the figures.
- observability: `CITY-SOURCE-R005` (the stream gaps report on the feed).
- security-privacy: `CITY-SOURCE-R001.2` (secret-named fields drop before parse) and `CITY-SOURCE-R011.1` (a `token` key refuses).
- performance: `CITY-SOURCE-R002` (the read pages without inventing facts).
- deploy: `CITY-SOURCE-R011.4` (the build ships the scenarios and the schema).
- non-goals: n/a: the source never calls the network directly.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the injection rule of `CITY-SOURCE-R012`.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; `src/source/` holds no network code and the host injects the transport.
- ecosystem-boundaries: none found; the family owns the CitySource contract, schemas and demo source.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every payload parses through its zod schema and secret-named fields never reach the engine.
- D-3: Planet edits have their own operations. The road and zone layer has one record and one version, and a log of digs would conflict on every write.
- D-4: One confirmed grant covers the edits of a session, because its preview states what it allows: the world, the actions, the largest brush, the edit rate and the end. It does not cover a delete, a reset, a change of policy or recipe, a restore or a brush above 32 m. Each of these has its own preview (`CITY-SOURCE-R014.7`).
- D-5: A large brush gets an approval, and the one writer still sends it. A direct write by the player would make a second writer.

## Alternatives

- A fetch inside the source. Rejected: the host injects the transport and the source never calls the network.
- One-shot control writes. Rejected: every control write previews with `require_plan` and confirms with `execute`.
- A preview for each dig. Rejected: it adds a round trip and a question to each stroke of a shovel.
- Clients that write their own entries. Rejected: two writers cannot give one order.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Five rows are planned: the connection, live tick, cursors, demo labels and presence. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 27 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- No untrue row found: the semantic deep-check and the mechanical pass over every row agree with the code; the readiness lane's closures stand.
