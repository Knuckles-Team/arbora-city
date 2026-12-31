# CITY-ONLINE — Multiplayer sessions, modes and cloud saves

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City online play
Part: city.game — Open-ended game
Depends-on: CITY-RUNTIME-R001.1, CITY-RUNTIME-R003.1, CITY-CONTROL-R001, CITY-PACKAGE-R001.2

## Outcome

A small group plays one settlement together on one authoritative session server that runs in a 4 GiB machine. Players join by address, lobby, directory or quick play, talk, compete in modes and continue their saves on another device. The platform host owns accounts, admission tokens, the server directory, provisioning and storage. The game never hosts its own authentication, MCP or JSON-RPC service. A small group can also play through a relay with no session server, where one peer host carries the session and the platform host still owns admission and storage.

### User Story 1 - Four friends play one settlement together (Priority: P1)

A host starts a session. Three friends join. Together they walk, drive and build in the same settlement while a few AI players fill the streets, and the server stays inside its budget.

**Acceptance Scenarios**:

1. **Given** a server with the default cap of 8, **When** four humans and four AI players are connected, **Then** a ninth human is refused `SERVER_FULL`.
2. **Given** a link dropped for 3 s, **When** it returns, **Then** no action is lost or applied twice.
3. **Given** a 120 ms round trip, **When** the local player moves, **Then** the avatar never waits for the server.

### User Story 2 - A player joins a session (Priority: P1)

A player joins by typing an address, entering a lobby code, picking a server from the host directory or pressing quick play.

**Acceptance Scenarios**:

1. **Given** a valid host token, **When** the player joins by any of the four paths, **Then** the session reaches `Playing`.
2. **Given** an expired token, **When** the player joins, **Then** the join refuses `ADMIT_EXPIRED`.

### User Story 3 - Players play a match (Priority: P2)

Players start a lobby in a mode, play to its limit, watch from the side when out and vote on the next map.

**Acceptance Scenarios**:

1. **Given** a team deathmatch lobby, **When** a team reaches 50 points, **Then** the match ends and every page shows the same scores.
2. **Given** a running match, **When** a spectator joins, **Then** the spectator follows a player and takes no player slot.

### User Story 4 - Teammates talk (Priority: P3)

Players talk in a proximity, team or party channel.

**Acceptance Scenarios**:

1. **Given** two players 41 m apart, **When** one speaks on proximity, **Then** the other hears nothing.
2. **Given** a blocked direct path, **When** two peers connect, **Then** the voice panel shows `relayed`.

### User Story 5 - Play stays fair (Priority: P2)

The server corrects impossible movement and removes repeat cheaters.

**Acceptance Scenarios**:

1. **Given** a client that moves at triple speed, **When** the server validates it, **Then** the avatar is snapped back each time.
2. **Given** four flags in one day, **When** the ladder runs, **Then** it logs, warns, kicks and bans in that order.

### User Story 6 - An operator runs a server (Priority: P2)

An operator edits one configuration file, schedules a restart and a backup, and moderates with a few commands.

**Acceptance Scenarios**:

1. **Given** a scheduled restart, **When** the time comes, **Then** the server announces at 60, 30 and 10 s, saves every player record and starts again from the save.

### User Story 7 - A player continues on another device (Priority: P2)

A player saves on one device and continues the same city on another.

**Acceptance Scenarios**:

1. **Given** a save pushed to the host store, **When** a second device starts, **Then** it loads that save.
2. **Given** two devices pushing from one revision, **When** the second pushes, **Then** the player chooses keep local, keep cloud or keep both.

### User Story 8 - Remote players stay exact when inputs arrive late (Priority: P1)

A player keeps moving while a late or divergent input arrives. The game rolls back to the last confirmed state, re-simulates through the same deterministic step and settles without a tear.

**Acceptance Scenarios**:

1. **Given** two peers at 120 ms round trip, **When** an input arrives late or diverges past the blend limit, **Then** both peers agree on the same digests after the rollback.

### User Story 9 - Friends play with no server (Priority: P2)

A small group starts a session with no provisioned server. A relay carries the messages, one peer host carries the session and the save still lands in the host store.

**Acceptance Scenarios**:

1. **Given** no server provisioned, **When** four players start a session, **Then** they play through the relay and the save lands in the host store.
2. **Given** a fifth player tries to join a relayed session, **When** the cap is reached, **Then** the join refuses `SERVER_FULL`.

### Edge Cases

- A ninth human joins a full server and refuses `SERVER_FULL`; a tenth waits in the queue.
- Resident memory above 2600 MiB drops AI players first, then refuses joins `SERVER_BUSY`.
- A client message over 16 KiB refuses `NET_TOO_LARGE`.
- A hit claim older than 250 ms is judged at 250 ms.
- A banned principal is refused `JOIN_BANNED` before a session starts.
- A third vote inside 60 s of the last refuses `VOTE_COOLDOWN`.
- A push from a stale revision is a conflict and never overwrites.
- A mode id the table does not hold refuses `MODE_UNKNOWN`.
- A rollback beyond its window snaps to the confirmed state and never re-simulates past the budget.
- A relayed session over 4 players refuses `SERVER_FULL` and requires an authoritative session.
- A relay that drops the session refuses the join `RELAY_UNREACHABLE` and never degrades to silent local play.

## Requirements

- **FR-001**: One authoritative session server holds a capacity budget inside 4 GiB, with explicit session states, range-limited replication, labelled AI players and a metrics sample. Rows: `CITY-ONLINE-R001.1`, `CITY-ONLINE-R001.2`, `CITY-ONLINE-R001.3`, `CITY-ONLINE-R001.4`, `CITY-ONLINE-R001.5`, `CITY-ONLINE-R001.8`, `CITY-ONLINE-R001.9`.
- **FR-002**: A typed binary protocol with reliable and unreliable channels, a bandwidth cap and a reconnecting connection machine. Rows: `CITY-ONLINE-R002.1`, `CITY-ONLINE-R002.2`, `CITY-ONLINE-R002.3`, `CITY-ONLINE-R002.4`.
- **FR-003**: Prediction, interpolation and server rewind hide latency. Rows: `CITY-ONLINE-R003.1`, `CITY-ONLINE-R003.2`, `CITY-ONLINE-R003.3`.
- **FR-004**: Players join by address, lobby, directory or quick play, and admission accepts only a host-issued token. Rows: `CITY-ONLINE-R004.1`, `CITY-ONLINE-R004.2`, `CITY-ONLINE-R004.3`, `CITY-ONLINE-R004.4`, `CITY-ONLINE-R004.5`, `CITY-ONLINE-R004.6`.
- **FR-005**: Voice channels connect players through ICE with a relay fallback. Rows: `CITY-ONLINE-R005.1`, `CITY-ONLINE-R005.2`.
- **FR-006**: The server validates movement, damage and packets, scores behaviour and applies one sanction ladder. Rows: `CITY-ONLINE-R006.1`, `CITY-ONLINE-R006.2`, `CITY-ONLINE-R006.3`, `CITY-ONLINE-R006.4`.
- **FR-007**: Matches run in rule-driven modes: team deathmatch, free for all, arena, capture the flag, king of the hill, battle royale, survival, defense and race. Rows: `CITY-ONLINE-R007.1`, `CITY-ONLINE-R007.2`, `CITY-ONLINE-R007.3`, `CITY-ONLINE-R007.4`, `CITY-ONLINE-R007.5`, `CITY-ONLINE-R007.6`, `CITY-ONLINE-R007.7`, `CITY-ONLINE-R007.8`, `CITY-ONLINE-R007.9`.
- **FR-008**: Spectators follow matches and players vote to kick, change map or extend time. Rows: `CITY-ONLINE-R008.1`, `CITY-ONLINE-R008.2`.
- **FR-009**: The server is configured, administered and scheduled from data, and backs itself up. Rows: `CITY-ONLINE-R009.1`, `CITY-ONLINE-R009.2`, `CITY-ONLINE-R009.3`, `CITY-ONLINE-R009.4`.
- **FR-010**: Saves sync to the host store with conflict choices and a version list. Rows: `CITY-ONLINE-R010.1`, `CITY-ONLINE-R010.2`, `CITY-ONLINE-R010.3`.
- **FR-011**: Each rollup has wiring and a served browser proof. Rows: `CITY-ONLINE-R001.6`, `CITY-ONLINE-R001.7`, `CITY-ONLINE-R002.5`, `CITY-ONLINE-R002.6`, `CITY-ONLINE-R003.4`, `CITY-ONLINE-R003.5`, `CITY-ONLINE-R004.7`, `CITY-ONLINE-R004.8`, `CITY-ONLINE-R005.3`, `CITY-ONLINE-R005.4`, `CITY-ONLINE-R006.5`, `CITY-ONLINE-R006.6`, `CITY-ONLINE-R007.10`, `CITY-ONLINE-R007.11`, `CITY-ONLINE-R008.3`, `CITY-ONLINE-R008.4`, `CITY-ONLINE-R009.5`, `CITY-ONLINE-R009.6`, `CITY-ONLINE-R010.4`, `CITY-ONLINE-R010.5`, `CITY-ONLINE-R011.4`, `CITY-ONLINE-R011.5`, `CITY-ONLINE-R012.5`, `CITY-ONLINE-R012.6`.
- **FR-012**: Remote players re-simulate deterministically from the last confirmed state when inputs arrive late or diverge, inside a tick budget that settles the picture. Rows: `CITY-ONLINE-R011.1`, `CITY-ONLINE-R011.2`, `CITY-ONLINE-R011.3`.
- **FR-013**: A small group plays through a relay with no session server: one peer host carries authority, admission stays on the platform path and saves land in the host store. Rows: `CITY-ONLINE-R012.1`, `CITY-ONLINE-R012.2`, `CITY-ONLINE-R012.3`, `CITY-ONLINE-R012.4`.

## Success Criteria

- **SC-001**: Four human and four AI sessions run 10 minutes in one settlement with resident memory at or under 3072 MiB and tick p95 at or under 35 ms. Rows: `CITY-ONLINE-R001.7`.
- **SC-002**: A dropped link of 3 s loses and repeats no action. Rows: `CITY-ONLINE-R002.5`, `CITY-ONLINE-R002.6`.
- **SC-003**: Upstream stays at or under 16 KiB/s and downstream at or under 64 KiB/s per client. Rows: `CITY-ONLINE-R002.3`.
- **SC-004**: Every join path reaches `Playing`, and a bad token is refused by name. Rows: `CITY-ONLINE-R004.8`.
- **SC-005**: A scripted speed hack is corrected at every step and kicked at the third flag. Rows: `CITY-ONLINE-R006.6`.
- **SC-006**: A restart keeps every player record and the world. Rows: `CITY-ONLINE-R009.6`.
- **SC-007**: Two peers at 120 ms round trip agree on the same digests after a forced divergence and rollback, inside the tick budget. Rows: `CITY-ONLINE-R011.5`.
- **SC-008**: Four players play one settlement through the relay with no server running, and the save lands in the host store. Rows: `CITY-ONLINE-R012.6`.

## Assumptions

- The declared workload is 4 human and 4 AI players in one active settlement plus one cold settlement, in a 4 GiB machine with at most 3 GiB resident (`docs/vision-reconciliation.md`, release gates). Counts above it are raised only after a soak at the new count is recorded in the owning plan.
- The larger ambition of 512 human and 512 AI players on a mesh of servers, with shards, a message bus, cross-shard handoff and auto-scaling, is an assumption and not a requirement. It needs a measured design after the declared workload passes; no row here depends on it.
- The platform host issues and signs the admission token, supplies the server directory and the save store, provisions servers and runs the control panel, alerting and log collection. Sign-in, two-factor, recovery and account deletion belong to it.
- Modes are play. They run only in a session started with the play flag and never in a live platform district. This is a recorded exception to the harm rule of the constitution, tracked in the plan.
- The browser is the only client. Voice uses the standard peer connection and ICE agent of the browser, with servers named in `server.json`.
- A relayed session of at most 4 players is a small-group path; the declared workload of 4 human and 4 AI players stays on the authoritative server.

## Why a new spec

The search `git grep -n "multiplayer\|session\|lobby\|anticheat" -- specs` found only the single-player runtime and the 65 backlog folders for online play. No owner row covered a session server, a wire protocol, joining, modes or cloud saves. The backlog families fold into the rows above; the 56 auth rows, the cloud provisioning rows and the mesh rows move to the platform host or to the larger-ambition assumption.

## Scope and interfaces

Owned: the session server, the budget, the wire protocol, latency hiding, deterministic rollback, relay sessions for small groups, joining, voice, authority checks and sanctions, match modes, spectating and votes, server configuration, administration and scheduling, and cloud save sync. Not owned: accounts and tokens, the directory, the save store and provisioning (the platform host), what an action does in play (`CITY-CONTROL`, `CITY-COMBAT`, `CITY-DRIVING`), and the image build and release (`CITY-PACKAGE`).
