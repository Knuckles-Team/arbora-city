# CITY-AVATAR — Research

Findings that support the decisions in [plan.md](plan.md), stated in this platform's terms.

## Physics: the Jolt engine behind our adapter

Decision: Jolt Physics, through the pinned single-thread WebAssembly build of `jolt-physics`, behind `src/engine/physics/jolt/`. It replaces the bounded kinematic solver and the hand-written module under `src/game/physics/collisions/`.

- The earlier decision held while the city had no stacking, joints or ragdolls. Combat, ragdolls, destruction and explosions now exist, so its own revisit trigger fired.
- The engine gives a virtual character with stairs, slopes and moving ground, a wheeled vehicle controller with engine, gearbox and tyre curves, sensors, ragdolls and swing-twist joints.
- The cost the earlier decision named is real: a download of about 1 to 2 MB and an asynchronous start. `CITY-ARCH-R020.7` measures both, and `CITY-PERF-R014.1` sets the budget per profile.
- The float risk is handled by one pinned WebAssembly binary and a cross-engine digest fixture (`CITY-ARCH-R020.4`). A save holds our records, never an engine state blob.
- Our types (`CollisionWorld`, `Hit`, `CharacterState`, `VehicleState`) stay the interface, so game rules never see an engine type (constitution R-XIII).
- Each active frame owns one engine world, so a moving vessel's interior is a static world for the walker inside it (`CITY-ARCH-R003`).

## Cameras

Decision: one rig with one camera per mode and a shared sphere cast.

- One sphere cast against the collision world serves the street and chase cameras, so camera clipping has one fix.

## Grounding

- The mode and motion rows: `CITY-AVATAR-R001` to `CITY-AVATAR-R008`.
- The physics rows: `CITY-AVATAR-R009.1` to `CITY-AVATAR-R009.9`.
- The camera rows: `CITY-AVATAR-R010.1` to `CITY-AVATAR-R010.6`.
- The presence rows: `CITY-AVATAR-R011.1` to `CITY-AVATAR-R011.3`.
- The input and animation rows: `CITY-AVATAR-R012` to `CITY-AVATAR-R014.8`.
- The body rows: `CITY-AVATAR-R015` to `CITY-AVATAR-R025`.
- The stats rows: `CITY-AVATAR-R026` to `CITY-AVATAR-R031`.
- The bound suites carry `CITY-AVATAR-R001` to `CITY-AVATAR-R031` under `tests/engine/avatar/`, `tests/engine/physics/`, `tests/game/` and `e2e/`.

## Assumptions

- A-1: Twenty-eight rows are landed; twenty-five are planned. Status: resolved-by-fact `CITY-AVATAR-R001`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The machine rows raise in camelCase. Status: resolved-by-fact `CITY-AVATAR-R001`. Decision: the clauses carry ILLEGAL_AVATAR_TRANSITION and ILLEGAL_OCCUPANCY_TRANSITION in UPPER_SNAKE.
- A-3: Some rows name constants rather than refusals. Status: resolved-by-fact `CITY-AVATAR-R016`. Decision: those clauses carry none.
- A-4: The contact row held two outcomes in one sentence. Status: resolved-by-fact `CITY-AVATAR-R022`. Decision: the clause keeps one observable.

## Gap sweep

- crud: `CITY-AVATAR-R028` (the ledger counts, resets and saves).
- consumers: `CITY-AVATAR-R014.7` (the driver consumes the avatar state).
- config: `CITY-AVATAR-R015` (the field of view reads the player setting).
- docs: n/a: the row text names the figures.
- observability: `CITY-AVATAR-R008` (presence heartbeats report the mode and rate).
- security-privacy: `CITY-AVATAR-R011.1` (an expired sample hides the avatar).
- performance: `CITY-AVATAR-R009.8` (the hot path proves walk, drive, sail and fly).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the avatar never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the engine seam keeps upstream types out of the game code.
- ecosystem-boundaries: none found; the family owns the avatar engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One collision world serves every camera cast and physics query.

## Alternatives

- The hand-written collision module. Rejected: the Jolt engine gives stairs, slopes and moving ground.
- Per-camera sphere casts. Rejected: one shared cast serves the street and chase cameras.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Twenty-five rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 57 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 3 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-AVATAR-R009. Closed by: CITY-AVATAR-R009
