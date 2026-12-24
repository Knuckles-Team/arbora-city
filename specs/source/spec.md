# CITY-SOURCE — The CitySource contract: Arbora events drive the city

CitySource serves the [optional live projection](../VISION.md#the-city-as-a-window-into-arbora). The local campaign runs from its seed, game clock and save.

Owner: arbora-city. Cross-repo IDs: `ARBORA-FLEET-R084`, `ARBORA-FLEET-R087`, `ARBORA-FLEET-R088`, `ARBORA-FLEET-R090`, `ARBORA-OPS-R915.1`, `ARBORA-OPS-R916.1`, `ARBORA-OPS-R960`, `ARBORA-OPS-R961`, `ARBORA-FLEET-R160.1` to `ARBORA-FLEET-R160.6`.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City data source
Part: city.source — Source contract
Depends-on: ARBORA-FLEET-R090, ARBORA-OPS-R960, ARBORA-OPS-R961, ARBORA-OPS-R915.1

## Outcome

The city shows what the platform does, as it does it. Every building, vehicle and character comes from an Arbora read or an Arbora event. The city starts no work on its own: work runs in the platform run loop, and the city shows it. A host without Arbora runs a demo city that says so on every element.

## User Scenarios & Testing

### User Story 1 - The city moves only when the platform moves (Priority: P1)

An operator watches the city to see platform activity. A vehicle or character that moves without a platform event would mislead them.

**Acceptance Scenarios**:

1. **Given** a live source and no platform events for 60 s, **When** the operator watches, **Then** no character or vehicle moves.
2. **Given** a live source, **When** one tool call event arrives, **Then** one van trip starts to the tool's connector building.

### User Story 2 - A failed read degrades honestly (Priority: P1)

An operator must know when the city is stale. A failure must never swap in invented data.

**Acceptance Scenarios**:

1. **Given** a live city, **When** Arbora refuses a read with `SCOPE_REQUIRED`, **Then** the badge reads `DEGRADED`, the banner names the code and the last live snapshot stays.
2. **Given** a degraded city, **When** the next read succeeds, **Then** the badge returns to `LIVE` and the cursors resume.

### User Story 3 - The demo city is always labelled (Priority: P2)

A visitor without a platform sees a demo city. They must never take it for live data.

**Acceptance Scenarios**:

1. **Given** a host with no transport, **When** the city mounts, **Then** every element carries provenance `demo` and the badge reads `DEMO`.

### User Story 4 - People appear and write through Arbora (Priority: P2)

A signed-in operator walks the city and saves layout edits. Their presence and edits go through Arbora with preview and confirm.

**Acceptance Scenarios**:

1. **Given** an operator in the city, **When** 5 s pass, **Then** one flat heartbeat reaches `fleet.city.presence.heartbeat`.
2. **Given** an operator saves an edit, **When** Arbora returns a plan, **Then** the host shows the confirm summary and the confirm call carries `execute: true`.

### User Story 5 - A shared planet keeps its edits (Priority: P1)

The owner of a world shares it with one confirmed grant. All digs of the session are stored without a further question and are there on the next visit.

**Acceptance Scenarios**:

1. **Given** a shared world without a grant, **When** a player digs, **Then** the owner is asked once, and the dig waits.
2. **Given** an open grant, **When** the owner resets the world or a player uses a 40 m brush, **Then** that action has its own preview.
3. **Given** a grant that has ended, **When** the next batch is sent, **Then** it is refused and the world tells the owner.
4. **Given** a second writer, **When** it appends an old sequence, **Then** it is refused and the log stays whole.

### Edge Cases

- A payload that fails its schema keeps the last valid snapshot and names the operation.
- A cursor that expires resets the stream and adds one `stream.gap` entry.
- A host without the heartbeat capability never publishes presence.
- An expired plan rejects the confirm with `PLAN_EXPIRED`.

## Requirements

- **FR-001**: The source exposes one interface for every read and write. Rows: `CITY-SOURCE-R001.1`.
- **FR-002**: Every payload is parsed by its schema and secret-named fields are dropped. Rows: `CITY-SOURCE-R001.2`.
- **FR-003**: The source calls only the listed operations. Rows: `CITY-SOURCE-R001.3`.
- **FR-004**: The Arbora source maps operation results through an injected transport. Rows: `CITY-SOURCE-R002`.
- **FR-005**: The connection state is an explicit machine with no demo fallback. Rows: `CITY-SOURCE-R003`.
- **FR-006**: Arbora events drive the tick; the simulation generates no live work. Rows: `CITY-SOURCE-R004`, `CITY-SOURCE-R005`.
- **FR-007**: The demo source labels every element. Rows: `CITY-SOURCE-R006`.
- **FR-008**: Presence polls at the served interval and publishes a flat fenced heartbeat. Rows: `CITY-SOURCE-R007`.
- **FR-009**: Writes preview first and confirm through the handle; dispatch starts a real run. Rows: `CITY-SOURCE-R008`, `CITY-SOURCE-R009`.
- **FR-010**: The heartbeat carries the avatar's activity and the snapshot marks the caller. Rows: `CITY-SOURCE-R007.1`.
- **FR-011**: The source reads tools, approvals and proposals and writes tool calls and decisions, each under a requested plan. Rows: `CITY-SOURCE-R010.1`, `CITY-SOURCE-R010.2`, `CITY-SOURCE-R010.3`, `CITY-SOURCE-R010.4`, `CITY-SOURCE-R010.5`, `CITY-SOURCE-R010.6`.
- **FR-012**: A scenario script drives the demo source with timed events, and the bundled set covers every event kind and state. Rows: `CITY-SOURCE-R011.1`, `CITY-SOURCE-R011.2`, `CITY-SOURCE-R011.3`, `CITY-SOURCE-R011.4`, `CITY-SOURCE-R011.5`.
- **FR-013**: Engine modules that read or write Arbora take the injected source, never a request function or a URL. Rows: `CITY-SOURCE-R012`.
- **FR-014**: The source speaks the shapes Arbora serves, so the city boots from a live Arbora. Rows: `CITY-SOURCE-R013`.
- **FR-015**: The source carries the planet policy, the edit log and the snapshots under one confirmed grant for a session. Every other world action has its own preview. Rows: `CITY-SOURCE-R014.1`–`CITY-SOURCE-R014.7`.
- **FR-016**: The tool, approval and proposal calls speak the shapes Arbora serves. Rows: `CITY-SOURCE-R015`, `CITY-SOURCE-R016`, `CITY-SOURCE-R017`.

## Success Criteria

- **SC-001**: With zero events for 60 s, zero characters move in live mode. Rows: `CITY-SOURCE-R004`.
- **SC-002**: The recorded operation set equals `operations.json` exactly. Rows: `CITY-SOURCE-R001.3`.
- **SC-003**: Every illegal connection pair is refused. Rows: `CITY-SOURCE-R003`.
- **SC-004**: Zero control writes complete in one call. Rows: `CITY-SOURCE-R010.3`.
- **SC-005**: Zero event kinds or states of the mapping lack a bundled scenario step. Rows: `CITY-SOURCE-R011.3`.
- **SC-006**: Edits of a session are equal after a reload, and no stored entry holds a name. Rows: `CITY-SOURCE-R014.3`, `CITY-SOURCE-R014.6`.

## Assumptions

- Arbora serves the operations named in `operations.json`; the new ones are `ARBORA-FLEET-R090`, `ARBORA-OPS-R960` and `ARBORA-OPS-R961`.
- Each host gateway allowlists exactly `operations.json`.

## Why a new spec

Overstory's `OVERSTORY-CITY-R003`, `R014`, `R020` and `R023` describe a host route, a simulated fallback, a planned live bridge and planned presence. None defines a transport-neutral contract that two hosts share. This spec owns that contract; the supersede table in `CITY-PACKAGE` plan maps the old rows here.

## Scope and interfaces

Owned: the interface, the schemas, the operation list, the Arbora source, the connection machine, the event-driven tick, cursors, the demo source, presence and writes. Not owned: the operations themselves (arbora), the host transports (overstory, axil), the mapping of events to forms (`CITY-MAPPING`).
