# CITY-CONTROL — The city as a control surface: preview, confirm and run through Arbora

Owner: arbora-city. Cross-repo IDs: none in rows; the operations are listed by `CITY-SOURCE-R010.2`.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City control surface
Part: city.control — Controls and access
Depends-on: CITY-SOURCE-R010, CITY-AVATAR-R009.6

## Outcome

A signed-in person acts on the platform from inside the city. They walk into a connector's building to run one of its tools. They decide approvals at the door where they wait, and evolution proposals at the planning office. They follow an agent's run as a mission and may ride along. A city-wide alert level shows the system's threat state from the security stream. Every action previews first, waits for the person in one confirm dialog, and runs only as an Arbora operation under that person. The city never decides, and nothing runs without confirmation. An agent plays the game itself through one typed player-action contract that the host registers with Arbora; the city hosts no server.

## User Scenarios & Testing

### User Story 1 - An operator runs a connector tool from its building (Priority: P1)

An operator walks into a connector's building, picks a tool, fills its arguments and runs it.

**Acceptance Scenarios**:

1. **Given** a connector building, **When** the operator enters its door, **Then** the tool board lists the tools the operator may call.
2. **Given** a filled tool form, **When** the operator presses `Run`, **Then** the dialog shows the plan and the call runs only after `Run` in the dialog.

### User Story 2 - An approver decides work waiting at a door (Priority: P1)

An approver sees a placard at a building's door with pending approvals and decides them there.

**Acceptance Scenarios**:

1. **Given** a pending item for a connector's tool, **When** the approver opens the door placard, **Then** the item shows its preview, proposer, gate class and expiry.
2. **Given** an item the approver proposed, **When** they open it, **Then** no `Approve` button shows.

### User Story 3 - A reviewer decides an evolution proposal (Priority: P2)

A reviewer goes to the planning office and approves or vetoes a proposal under review.

**Acceptance Scenarios**:

1. **Given** a proposal under review, **When** the reviewer approves and confirms, **Then** the crane appears only when the platform's proposal event arrives.

### User Story 4 - An operator follows a run as a mission (Priority: P2)

An operator follows an agent's run from stop to stop and rides along on its bus.

**Acceptance Scenarios**:

1. **Given** a running run, **When** the operator follows it, **Then** the HUD lists one stop per step and marks each stop done on its event.
2. **Given** the operator rides along, **When** they press a steering key, **Then** the bus keeps its route.

### User Story 5 - Everyone sees the system's threat level (Priority: P2)

Anyone in the city sees how much the security stream reports right now.

**Acceptance Scenarios**:

1. **Given** 3 `deny` verdicts in 15 minutes, **When** the HUD updates, **Then** the meter reads `3 High` with three bars.

### User Story 6 - An agent plays as a player would (Priority: P1)

An agent observes the game as a player, sends bounded verbs and input batches, and sees the same state a person would reach by hand.

**Acceptance Scenarios**:

1. **Given** a fixture city, **When** an agent calls `observe`, **Then** it receives at most 200 entities with stable ids and the verbs it may use.
2. **Given** a request id already applied, **When** the agent sends it again, **Then** the first result returns and nothing applies twice.
3. **Given** a person pressing a key during a batch, **When** the batch runs, **Then** it pauses with `INPUT_OWNED`.

### User Story 7 - A person speaks a command (Priority: P3)

A person holds push-to-talk, says `follow me`, and a companion follows.

**Acceptance Scenarios**:

1. **Given** a host speech service, **When** the person says `follow me`, **Then** the follow command runs and a caption shows the result.
2. **Given** a phrase mapped to a platform write, **When** the person says it, **Then** only the confirm dialog opens.

### Edge Cases

- A second action while one is open refuses `CONTROL_BUSY`.
- An expired plan closes the dialog as `Expired` and runs nothing.
- Every action in the demo refuses `DEMO_NO_ACTIONS` with no source call.
- A run with no event for 120 s turns the mission `Lost`.
- An unknown refusal code shows `Refused: <code>`.
- A repeated request id returns the first result and applies nothing.
- A debug command outside the sandbox refuses `UNKNOWN_ACTION`.
- A phrase below 0.8 token overlap gives `NO_MATCH`.

## Requirements

- **FR-001**: One action machine and one confirm dialog carry every write. Rows: `CITY-CONTROL-R001.1`, `CITY-CONTROL-R001.2`, `CITY-CONTROL-R001.4`.
- **FR-002**: Arbora authorizes every action; the city decides nothing and has no combat. Rows: `CITY-CONTROL-R001.3`.
- **FR-003**: Buildings run tools, decide approvals and decide proposals. Rows: `CITY-CONTROL-R002.1`, `CITY-CONTROL-R002.2`, `CITY-CONTROL-R002.3`, `CITY-CONTROL-R002.4`.
- **FR-004**: Missions follow runs and work items, with ride-along. Rows: `CITY-CONTROL-R003.1`, `CITY-CONTROL-R003.2`, `CITY-CONTROL-R003.4`.
- **FR-005**: The alert level encodes the security stream. Rows: `CITY-CONTROL-R003.3`.
- **FR-006**: Each rollup has a served browser proof. Rows: `CITY-CONTROL-R001.5`, `CITY-CONTROL-R002.5`, `CITY-CONTROL-R003.5`, `CITY-CONTROL-R004.7`, `CITY-CONTROL-R005.5`.
- **FR-007**: One typed player-action contract serves the interface, replay and the host. Rows: `CITY-CONTROL-R004`, `CITY-CONTROL-R004.1`, `CITY-CONTROL-R004.2`, `CITY-CONTROL-R004.3`, `CITY-CONTROL-R004.4`, `CITY-CONTROL-R004.5`, `CITY-CONTROL-R004.6`.
- **FR-008**: Voice commands map to the same verbs. Rows: `CITY-CONTROL-R005`, `CITY-CONTROL-R005.1`, `CITY-CONTROL-R005.2`, `CITY-CONTROL-R005.3`, `CITY-CONTROL-R005.4`.
- **FR-009**: The host's capability table, the dispatch actions, the handle methods and the dev tools stay one set. Rows: `CITY-CONTROL-R006`.
- **FR-010**: A goal becomes a run only through a proposed plan that the person saw and confirmed. Rows: `CITY-CONTROL-R007`.

## Success Criteria

- **SC-001**: Every write reaches the transport twice: preview, then execute with its plan. Rows: `CITY-CONTROL-R001.3`.
- **SC-002**: Zero transport calls from any demo action. Rows: `CITY-CONTROL-R001.3`.
- **SC-003**: Zero mission stops marked done without their event. Rows: `CITY-CONTROL-R003.1`.
- **SC-004**: An observation holds at most 200 entities and 64 KiB. Rows: `CITY-CONTROL-R004.1`.
- **SC-005**: Zero listening sockets or frame parsers exist in `src/engine/`. Rows: `CITY-CONTROL-R004.5`.
- **SC-006**: The agent route and the player route end in equal state at one seed. Rows: `CITY-CONTROL-R004.7`.

## Assumptions

- Arbora serves a caller-requested plan for any mutating operation, the approval inbox and the proposal decision; `CITY-SOURCE-R010.2` lists them and their provider rows.
- The host transport carries the signed-in user; the anonymous sandbox has no control capability.

## Why a new spec

The search `git grep -n "approval\|proposal\|mission\|alert level\|tool board\|fleet.call" -- specs` found `CITY-SOURCE-R008` and `R009` (the preview and confirm flow for edits and dispatch) and the forms of `CITY-MAPPING-R002.13` and `R002.4` (proposals and runs as scenery that shows data). None owns acting on a connector, an approval or a proposal, missions or an alert level. In overstory, `OVERSTORY-CITY-R043` asks that anything the web interface can do, the city can do; this spec owns the actions, and `R043` keeps the parity table.

## Scope and interfaces

Owned: the player-action contract (`observe`, verbs, input batches, descriptors, sandbox debug commands), voice commands, the action machine, the confirm dialog, the refusal texts, the tool board, the approval placards, the proposal board, missions, ride-along and the alert level. Not owned: serving, admission, authentication and the multiplexer (Arbora), the operations and their methods on the source (`CITY-SOURCE`), the triggers and the camera (`CITY-AVATAR`), the forms that show results (`CITY-MAPPING`), sirens (`CITY-AUDIO`).
