# CITY-RUNTIME — Research

Findings that support the decisions in [plan.md](plan.md), stated in this platform's terms.

## Tick rate

Decision: 20 Hz with 3 physics substeps (60 Hz effective for vehicles and the walker).

- A fixed tick makes the step independent of the display rate, so replay and saves need no frame data.
- 20 Hz keeps one step under 10 ms with 400 vehicles, 2000 pedestrians and 16384 snapshot slots on the reference laptop. 60 Hz would triple worker load for motion the render already smooths.
- Interpolation shows the world one tick (50 ms) behind. The camera look runs on the render side every frame, so first-person view has no tick delay; only body motion has it.
- Rejected: a variable step tied to the frame. It breaks determinism and makes replay depend on the machine.
- Rejected: 30 Hz. It buys little over 20 Hz with substeps and costs 50% more worker time.

## Snapshot transport

Decision: transferable buffers by default; shared memory when the page is cross-origin isolated.

- A transferred buffer moves with no copy and works on every page. A pool of 3 buffers lets the worker write while the render holds the two it interpolates.
- Shared memory needs the page isolation headers. With them, one shared buffer of 3 slots and two atomic words avoids every post.
- Both paths fill one layout, so consumers never branch.
- Rejected: structured-clone objects per entity. Cloning 16384 entities at 20 Hz costs several milliseconds of main-thread time.
- Rejected: shared memory only. Hosts without the headers would lose the city.

## Render thread

Decision: render in a worker on an offscreen canvas when the browser supports it; otherwise on the main thread; with no GPU, the 2D schematic.

- A render worker keeps the main thread free for DOM panels, input and the source poll.
- The DOM HUD stays on the main thread, so screen readers and keyboard focus work unchanged.
- Picking is a message round trip; one frame of latency is acceptable for a click.
- Rejected: a second, worker-only renderer. Both threads run the same render module.

## Determinism

Decision: one seeded generator in the state, no clock in a step, sorted iteration, positions hashed at 1 mm.

- Rounding before hashing keeps the digest stable across engines that differ in the last float bit.
- A lint block enforces the rule at the source, not only in tests.

## Live saves

Decision: a live city saves no world state of its own.

- The live world is a projection of platform facts; the revisioned snapshot of `fleet.city.presence` is the durable state.
- The viewer's own avatar persists through the presence heartbeat, which already writes a fenced, revisioned record per subject.
- Rejected: a separate city save store. It would be a second store for state the platform already holds.

## Grounding

- The fixed tick and the worker host: `src/engine/runtime/sim.worker.ts:80` and `CITY-RUNTIME-R001.1`.
- The snapshot transports: `src/engine/runtime/transport.ts:40` and `CITY-RUNTIME-R001.3`.
- The clock machine: `src/engine/runtime/clock.ts:15` and `CITY-RUNTIME-R002.3`.
- The save schema: `src/engine/runtime/save.ts:60` and `CITY-RUNTIME-R003.1`.
- The session machine: `src/engine/runtime/session.ts:27` and `CITY-RUNTIME-R005.1`.
- The settings load: `src/engine/runtime/settings.ts:104` and `CITY-RUNTIME-R006`.
- The bound suites carry `CITY-RUNTIME-R001.1` to `CITY-RUNTIME-R007` under `tests/engine/runtime/` and `e2e/`.

## Assumptions

- A-1: Twenty-four rows are landed; eleven are planned. Status: resolved-by-fact `src/engine/runtime/sim.worker.ts:80`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The machine rows raise in camelCase. Status: resolved-by-fact `src/engine/runtime/clock.ts:15`. Decision: the clauses carry `ILLEGAL_CLOCK_TRANSITION` and `ILLEGAL_RENDER_HOST_TRANSITION` in UPPER_SNAKE.
- A-3: `SETTINGS_DEFAULTED` marks a refused field value that takes its default. Status: resolved-by-fact `CITY-RUNTIME-R006`. Decision: the clause lists it as the refusal marker.

## Gap sweep

- crud: `CITY-RUNTIME-R004.1` (slots list, create, overwrite and delete).
- consumers: `CITY-RUNTIME-R001.6` (the runtime consumes the worker and the render host).
- config: `CITY-RUNTIME-R006` (the settings file persists the player choices).
- docs: n/a: the row text and the schemas name the figures.
- observability: `CITY-RUNTIME-R002.5` (the worker logs and digests every tick).
- security-privacy: `CITY-RUNTIME-R002.4` (the live bundle holds no secret-named key).
- performance: `CITY-RUNTIME-R001.1` (the fixed tick caps catch-up at 5 ticks).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the runtime never decides game rules.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the notes above.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; no network code sits in the runtime worker.
- ecosystem-boundaries: none found; the family owns the runtime engine in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: The machine refusal names move from camelCase to UPPER_SNAKE in the clauses.
- D-3: `SETTINGS_DEFAULTED` is the marker the settings row refuses with.

## Alternatives

- Main-thread stepping. Rejected: the sim worker steps on a fixed 20 Hz tick.
- Snapshot copies per post. Rejected: a pooled buffer transfers or shared memory publishes.
- One global save format. Rejected: the save schema is versioned and upgrades on load.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Eleven rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 40 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 4 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-RUNTIME-R001. Closed by: CITY-RUNTIME-R001
