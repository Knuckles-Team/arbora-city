# CITY-ONLINE — Research

## Grounding

- The budget and session rows: `CITY-ONLINE-R001.1` to `CITY-ONLINE-R001.9`.
- The protocol rows: `CITY-ONLINE-R002.1` to `CITY-ONLINE-R002.6`.
- The prediction rows: `CITY-ONLINE-R003.1` to `CITY-ONLINE-R003.5`.
- The join rows: `CITY-ONLINE-R004.1` to `CITY-ONLINE-R004.8`.
- The voice rows: `CITY-ONLINE-R005.1` to `CITY-ONLINE-R005.4`.
- The authority rows: `CITY-ONLINE-R006.1` to `CITY-ONLINE-R006.6`.
- The match rows: `CITY-ONLINE-R007.1` to `CITY-ONLINE-R007.11`.
- The spectator rows: `CITY-ONLINE-R008.1` to `CITY-ONLINE-R008.4`.
- The ops rows: `CITY-ONLINE-R009.1` to `CITY-ONLINE-R009.6`.
- The cloud-save rows: `CITY-ONLINE-R010.1` to `CITY-ONLINE-R010.5`.
- The planned suites carry `CITY-ONLINE-R001.1` to `CITY-ONLINE-R010.5` under `tests/server/`, `tests/net/` and `e2e/`.
- The rollback rows: `CITY-ONLINE-R011.1` to `CITY-ONLINE-R011.5`.
- The relay rows: `CITY-ONLINE-R012.1` to `CITY-ONLINE-R012.6`.
- The deterministic step and the digests: `src/engine/runtime/cityRun.ts:84` and `src/engine/runtime/digest.ts:14`.

## Assumptions

- A-1: All 64 rows are planned; no server or net test ships yet. Status: resolved-by-fact `CITY-ONLINE-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: Some rows name metric fields and constants rather than refusals. Status: resolved-by-fact `CITY-ONLINE-R001.5`. Decision: RSS_SHED_MIB, TICK_P95_MS, SERVER_TICK_HZ, DECLARED_AI and AUTHORITY_CORRECTION stay out of the refusal clauses.
- A-3: The correction signal is an outcome, not a refusal. Status: resolved-by-fact `CITY-ONLINE-R006.1`. Decision: that clause carries none until a row names a code.
- A-4: The refusal codes are the bare codes the rows name. Status: resolved-by-fact `CITY-ONLINE-R004.5`. Decision: the clauses carry the ADMIT, JOIN, NET, LOBBY, MATCH, MODE, VOTE, SPECTATE, CONFIG, QUEUE, RULE, ADMIN, KICKED and CLOUD codes as named.
- A-5: The rollback re-simulation and the peer-host tick both run through the one deterministic step of the runtime. Status: decided D-3. Decision: no second simulation path exists; a differing tick fails the digest and falls back.
- A-6: A relayed session keeps the platform admission and the host-store save. Status: decided D-4. Decision: the relay is transport only; it holds no accounts, tokens or storage.

## Gap sweep

- crud: `CITY-ONLINE-R010.1` (a save uploads, downloads and versions).
- consumers: `CITY-ONLINE-R001.6` (the tick loop consumes the server modules).
- config: `CITY-ONLINE-R009.1` (the server config loads and validates).
- docs: n/a: the row text names the figures.
- observability: `CITY-ONLINE-R001.5` (the metrics ring reports the budget).
- security-privacy: `CITY-ONLINE-R004.5` (the admission refuses forged tokens).
- performance: `CITY-ONLINE-R001.7` (eight players hold the frame budget).
- deploy: `CITY-ONLINE-R009.4` (the scheduler runs restarts and backups).
- non-goals: n/a: the server never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the codec keeps the wire types shared with the client.
- ecosystem-boundaries: none found; the family owns the session server and wire codec in this repository.
- C-1: The Outcome frames every session on an authoritative server and the relay rollup adds a serverless path. Resolution: decided D-4 — the relay path is a small-group transport where one peer host carries the session and the platform host still owns admission and storage.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One admission path serves every join route.
- D-3: The rollback re-simulates from the last confirmed snapshot through the one runtime step; the window is a design value the bench judges.
- D-4: A relayed session carries at most 4 players with one peer host carrying authority; admission tokens and the save stay on the platform path.
- D-5: A candidate netcode middleware is adopted only by a recorded trial on the net bench scenes: the numbers, the verdict and the rejection shape go into this file, and the first-party path stays the default until the trial passes.

## Alternatives

- Per-route join handlers. Rejected: one admission path ends every join route.
- Server-authoritative-only movement. Rejected: the client predicts and the server reconciles at the view tick.
- Rollback for every session size. Rejected: large sessions pay re-simulation cost with no gain; the authoritative path and interpolation stay for them.
- A game-hosted relay service. Rejected: the platform host owns provisioning; the relay is a transport the group reaches, not a service this game runs.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: All 75 rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 74 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 10 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-ONLINE-R001. Closed by: CITY-ONLINE-R001
