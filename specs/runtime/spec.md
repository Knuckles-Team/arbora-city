# CITY-RUNTIME — The engine runtime: a fixed-tick simulation worker, replay, clock and saves

Owner: arbora-city. Cross-repo IDs: none in rows; the live load reads the operations of `CITY-SOURCE-R007.1`.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City runtime
Part: city.engine — City engine
Depends-on: CITY-PACKAGE-R001.4, CITY-SOURCE-R007.1

## Outcome

The simulation runs off the main thread on a fixed 20 Hz tick, so a slow frame never changes the city. The render draws every display frame between the two newest snapshots. A seed and an input log reproduce any run, so a bug report replays offline. One clock owns pause, speed and time of day. A demo city saves whole to the browser, and a live city reloads from the platform's facts.

## User Scenarios & Testing

### User Story 1 - The city stays smooth while the simulation stays exact (Priority: P1)

A viewer on a laptop sees smooth motion at 120 frames per second. The simulation behind it advances in fixed steps that do not depend on the frame rate.

**Acceptance Scenarios**:

1. **Given** a mounted city, **When** 10 s pass, **Then** the simulation runs 200 ticks and the render draws more frames than ticks.
2. **Given** a page that is cross-origin isolated, **When** the city mounts, **Then** snapshots cross through shared memory; otherwise they cross by transfer.

### User Story 2 - A maintainer replays a reported bug (Priority: P1)

A maintainer receives a bug report file and needs the same city, tick by tick.

**Acceptance Scenarios**:

1. **Given** an exported report, **When** the maintainer runs `node scripts/replay.mjs report.json`, **Then** every digest matches and the command exits 0.
2. **Given** a report whose run diverges, **When** the replay runs, **Then** it exits 5 and prints the first diverging tick.

### User Story 3 - An operator pauses and speeds up the demo (Priority: P2)

An operator pauses the city to look at a moment, or speeds the demo day up.

**Acceptance Scenarios**:

1. **Given** the demo at speed 1, **When** the operator sets speed 4, **Then** one in-game day lasts 150 s.
2. **Given** a live city, **When** the operator asks for speed 2, **Then** the request refuses with `LIVE_SPEED_FIXED`.

### User Story 4 - An operator comes back to the same city (Priority: P2)

An operator saves a demo city and loads it later. A live operator reloads the page and finds their avatar where they left it.

**Acceptance Scenarios**:

1. **Given** a saved demo city, **When** the operator loads it, **Then** the state digest equals the digest at save.
2. **Given** a live city with an accepted heartbeat, **When** the page reloads, **Then** the avatar starts at that pose.

### User Story 5 - A player keeps several saves and recovers from a bad one (Priority: P2)

A player keeps ten saves, upgrades from an older game version and returns to a safe point after a mistake.

**Acceptance Scenarios**:

1. **Given** ten manual slots in use, **When** the player saves an eleventh, **Then** the save refuses `SLOT_FULL` and the ten slots stay unchanged.
2. **Given** a save from the previous schema version, **When** the player loads it, **Then** it upgrades and the state digest is valid.
3. **Given** a damaged slot, **When** the player loads it, **Then** the load refuses and the newest backup restores the last good state.

### Edge Cases

- A wake that is 400 ms late runs 5 ticks and counts the rest as overrun.
- A render that holds all 3 transfer buffers makes the worker drop a snapshot, never block.
- A worker render that does not answer in 3000 ms falls back to the main thread.
- A live pause longer than 10000 events drops the oldest and logs one `stream.gap`.
- A demo save larger than 2000000 characters refuses `SAVE_TOO_LARGE`.
- A save newer than the running game refuses `SAVE_VERSION_NEWER` and names both versions.
- A failed migration step restores the pre-migration copy and loses no data.
- A pause freezes the clock and adds nothing to play time.
- A malformed settings file falls back field by field to the defaults.

## Requirements

- **FR-001**: The simulation steps in a worker at a fixed tick and never on the main thread. Rows: `CITY-RUNTIME-R001.1`, `CITY-RUNTIME-R001.6`.
- **FR-002**: One snapshot layout crosses by transfer or shared memory, and the render interpolates. Rows: `CITY-RUNTIME-R001.2`, `CITY-RUNTIME-R001.3`, `CITY-RUNTIME-R001.4`.
- **FR-003**: The render runs on an offscreen canvas in a worker where supported, through one explicit machine. Rows: `CITY-RUNTIME-R001.5`.
- **FR-004**: A seed and a tick-stamped log reproduce every digest, and a report replays offline. Rows: `CITY-RUNTIME-R002.1`, `CITY-RUNTIME-R002.2`, `CITY-RUNTIME-R002.4`, `CITY-RUNTIME-R002.5`.
- **FR-005**: One clock machine owns pause, speed and time of day, tied to the event clock in live mode. Rows: `CITY-RUNTIME-R002.3`.
- **FR-006**: The demo saves its whole state; the live city loads from platform facts. Rows: `CITY-RUNTIME-R003.1`, `CITY-RUNTIME-R003.2`, `CITY-RUNTIME-R003.3`, `CITY-RUNTIME-R003.4`.
- **FR-007**: Each rollup has a served browser proof. Rows: `CITY-RUNTIME-R001.7`, `CITY-RUNTIME-R002.6`, `CITY-RUNTIME-R003.5`.
- **FR-008**: The embed page records a long run and replays a bundle. Rows: `CITY-RUNTIME-R002.7`.
- **FR-009**: Save slots, rolling backups and checkpoints give the player recoverable saves, verified and upgraded on load. Rows: `CITY-RUNTIME-R004.1`, `CITY-RUNTIME-R004.2`, `CITY-RUNTIME-R004.3`, `CITY-RUNTIME-R004.4`, `CITY-RUNTIME-R004.5`.
- **FR-010**: One session machine and one clock interface pause, speed and display time. Rows: `CITY-RUNTIME-R005.1`, `CITY-RUNTIME-R005.2`, `CITY-RUNTIME-R005.3`, `CITY-RUNTIME-R005.4`, `CITY-RUNTIME-R005.5`.
- **FR-011**: Player settings persist with per-field defaults, and a stalled module stops the boot by name. Rows: `CITY-RUNTIME-R006`, `CITY-RUNTIME-R007`.
- **FR-012**: Each new rollup has wiring and a served browser proof. Rows: `CITY-RUNTIME-R004.6`, `CITY-RUNTIME-R004.7`, `CITY-RUNTIME-R005.6`, `CITY-RUNTIME-R005.7`.

## Success Criteria

- **SC-001**: 200 ticks plus or minus 2 in 10 s on both backends. Rows: `CITY-RUNTIME-R001.7`.
- **SC-002**: 60 of 60 digests match on replay. Rows: `CITY-RUNTIME-R002.2`.
- **SC-003**: Zero calls to the simulation step on the main thread. Rows: `CITY-RUNTIME-R001.1`.
- **SC-004**: The ten-slot, newer-version and failed-migration cases all pass with no lost data. Rows: `CITY-RUNTIME-R004.1`, `CITY-RUNTIME-R004.2`.
- **SC-005**: A pause of 10 s adds 0 ticks and 0 ms of play time. Rows: `CITY-RUNTIME-R005.1`.

## Assumptions

- Every target browser supports module workers; the embed CSP already allows `worker-src 'self' blob:` (`CITY-PACKAGE-R001.5`).
- Shared memory needs a host that sends the two isolation headers; the overstory host files that as its own row.
- The durable live city state is the revisioned snapshot that `fleet.city.presence` serves.
- Slots use the browser database and the demo save keeps its `localStorage` key; both are local, and the cloud copy is `CITY-ONLINE-R010`.
- The old micro-spec families for save, persistence, encryption, compression, checkpoints, data versioning and the clock fold into the rows above; the folded backlog is `docs/vision-reconciliation.md`.

## Why a new spec

The search `git grep -n "worker\|tick\|replay\|save\|clock" -- specs` found `CITY-PERF-R005` (the world-generation worker only), `CITY-PACKAGE-R001.4` (the mount handle) and `CITY-SOURCE-R004` (the event poll). None owns a simulation worker, a tick, a snapshot transport, replay, the clock or saves. In overstory, `OVERSTORY-CITY-R012` (speed) and `OVERSTORY-CITY-R029` (replay) describe a main-thread clock; the supersede table in the `CITY-PACKAGE` plan maps them here.

## Scope and interfaces

Owned: the simulation worker, the step contract, the snapshot layout and transports, interpolation, the render host machine, determinism rules, the input log and digest, the replay harness, the clock machine and saves. Not owned: what a step simulates (`CITY-TRAFFIC`, `CITY-AVATAR`, `CITY-MAPPING`), the renderer (`CITY-RENDER`), the operations (`CITY-SOURCE`).

Also owned: save slots, backups, checkpoints, save compression and encryption, migration steps, the session machine, the time speed and day length interface, time events, the clock display, player settings and the boot timeout. Not owned: the cloud copy (`CITY-ONLINE`), the HUD frame (`CITY-HUD`).
