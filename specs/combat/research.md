# CITY-COMBAT — Research

## Grounding

- The weapon-profile and stat rows: `CITY-COMBAT-R001.1` to `CITY-COMBAT-R002.11`.
- The health, enemy and cover rows: `CITY-COMBAT-R003.1` to `CITY-COMBAT-R005.5`.
- The scoring, visual and sound rows: `CITY-COMBAT-R006.1` to `CITY-COMBAT-R008.5`.
- The budget and animation rows: `CITY-COMBAT-R009.1` to `CITY-COMBAT-R010.9`.
- The fire-pipeline, ammo and reload rows: `CITY-COMBAT-R011.1` to `CITY-COMBAT-R014.8`.
- The attachment, aim and ballistics rows: `CITY-COMBAT-R015.1` to `CITY-COMBAT-R018.4`.
- The bullet-type and reliability rows: `CITY-COMBAT-R019.1` to `CITY-COMBAT-R020.9`.
- The damage, melee and explosive rows: `CITY-COMBAT-R021.1` to `CITY-COMBAT-R023.8`.
- The destruction, particle and fire rows: `CITY-COMBAT-R024.1` to `CITY-COMBAT-R026.7`.
- The turret, bow, pickup and wanted rows: `CITY-COMBAT-R027.1` to `CITY-COMBAT-R030.11`.
- The space-combat and boundary rows: `CITY-COMBAT-R031.1` to `CITY-COMBAT-R033`.
- The 19 built rows bind to shipped suites, for example `CITY-COMBAT-R010.1` in tests/game/animations-weapon/ and `CITY-COMBAT-R026.1` in tests/game/hazards/fire.test.ts.
- The planned tests/game/combat/ suites ground the rest, for example `CITY-COMBAT-R001.1`.

## Assumptions

- A-1: The built flag is file existence. The 19 built rows bind to shipped suites and the clauses carry the specified behaviour either way. Status: resolved-by-fact `CITY-COMBAT-R010.1`. Decision: grounded in the bound suite names.
- A-2: EMPTY is a single-word token and stays out of the clauses; the machine rows raise without naming any code. Status: resolved-by-fact `CITY-COMBAT-R012.4`. Decision: those rows carry none and the codes above are the family's refusals.
- A-3: The family refuses with seven codes carried on their rows. Status: resolved-by-fact `CITY-COMBAT-R011.1`. Decision: FIRE_MODE_NOT_ALLOWED, NOT_READY, MAGAZINE_FULL, NO_RESERVE_AMMO, ATTACHMENT_INCOMPATIBLE, NOT_DAMAGEABLE, TURRET_LIMIT and INVENTORY_FULL appear on their rows and nowhere else.

## Gap sweep

- crud: `CITY-COMBAT-R015.2` (equip and unequip an attachment round-trips through the inventory).
- consumers: `CITY-COMBAT-R011.5` (the fire pipeline consumes the gate, the ray and hit resolution).
- config: `CITY-COMBAT-R001.1` (the weapon profiles are committed catalog data).
- docs: n/a: the row text names the figures.
- observability: `CITY-COMBAT-R006.1` (the kill feed records each kill with points and colour).
- security-privacy: `CITY-COMBAT-R004.7` (enemies carry no source entity id).
- performance: `CITY-COMBAT-R009.4` (the firefight holds the frame budget on the phone profile).
- deploy: n/a: the family ships in the package build.
- non-goals: `CITY-COMBAT-R033` (combat is play, never an Arbora action).

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; combat stays inside the play boundary of `CITY-COMBAT-R033`.
- ecosystem-boundaries: none found; the family owns combat in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every encounter carries the play label and no Arbora write.

## Alternatives

- A damage table per weapon family instead of catalog profiles. Rejected: the profile is the single source.
- Server-authoritative combat. Rejected: combat is client play and never an Arbora action.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The planned rows keep their clauses. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 228 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 29 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-COMBAT-R001. Closed by: CITY-COMBAT-R001
