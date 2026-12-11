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

## Assumptions

- A-1: All 64 rows are planned; no server or net test ships yet. Status: resolved-by-fact `CITY-ONLINE-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: Some rows name metric fields and constants rather than refusals. Status: resolved-by-fact `CITY-ONLINE-R001.5`. Decision: RSS_SHED_MIB, TICK_P95_MS, SERVER_TICK_HZ, DECLARED_AI and AUTHORITY_CORRECTION stay out of the refusal clauses.
- A-3: The correction signal is an outcome, not a refusal. Status: resolved-by-fact `CITY-ONLINE-R006.1`. Decision: that clause carries none until a row names a code.
- A-4: The refusal codes are the bare codes the rows name. Status: resolved-by-fact `CITY-ONLINE-R004.5`. Decision: the clauses carry the ADMIT, JOIN, NET, LOBBY, MATCH, MODE, VOTE, SPECTATE, CONFIG, QUEUE, RULE, ADMIN, KICKED and CLOUD codes as named.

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

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One admission path serves every join route.

## Alternatives

- Per-route join handlers. Rejected: one admission path ends every join route.
- Server-authoritative-only movement. Rejected: the client predicts and the server reconciles at the view tick.

## Review

- Author: spec-city lane author.
- Reviewer: pending — this lane runs one agent; the independent adversarial review is the lane reviewer's step on the pushed diff.
- R-1: All 64 rows are planned. Closed by: decided D-1.
