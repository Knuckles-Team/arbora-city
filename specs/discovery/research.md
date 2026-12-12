# CITY-DISCOVERY — Research

## Grounding

- The fog, flag and lamp rows: `CITY-DISCOVERY-R001.1` to `CITY-DISCOVERY-R001.5`.
- The mining bay and harvest rows: `CITY-DISCOVERY-R002.1` to `CITY-DISCOVERY-R002.4`.
- The refinery rows: `CITY-DISCOVERY-R003.1` to `CITY-DISCOVERY-R003.4`.
- The anomaly rows: `CITY-DISCOVERY-R004.1` to `CITY-DISCOVERY-R004.5`.
- The listing and decor rows: `CITY-DISCOVERY-R005` and `CITY-DISCOVERY-R006`.
- The Arbora reads behind the district state: `CITY-DISCOVERY-R001.1` cites the ops rows.

## Assumptions

- A-1: The whole family is planned; no source file exists yet. Status: resolved-by-fact `CITY-DISCOVERY-R001.1`. Decision: the clauses state the specified behaviour until the owning change lands.
- A-2: The anomaly rows name their refusal codes in the row text. Status: resolved-by-fact `CITY-DISCOVERY-R004.2`. Decision: the clauses carry those codes verbatim.

## Gap sweep

- crud: `CITY-DISCOVERY-R002.2` (the sync job records and the pile grows).
- consumers: `CITY-DISCOVERY-R005` (the anomaly list feeds the HUD badge).
- config: n/a: the family holds no knob; the fixtures carry the states.
- docs: n/a: the row text and the contracts name the figures.
- observability: `CITY-DISCOVERY-R005` (the badge and the feed lines report state).
- security-privacy: `CITY-DISCOVERY-R004.3` (quarantined content never renders and holds no payload field).
- performance: `CITY-DISCOVERY-R001.2` (the beam caps at four seconds).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: fog is a reading aid, not hidden state.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; the Arbora reads cite the ops rows in the row text only.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the discovery engine in this repository only.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Anomalies are never hidden; no settings call removes one from the list.

## Alternatives

- Hiding resolved anomalies. Rejected: the list shows every anomaly oldest first.
- Payload fields on quarantine tags. Rejected: the tag holds the code only and never the payload.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The whole family is planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 24 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 4 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-DISCOVERY-R001. Closed by: CITY-DISCOVERY-R001
