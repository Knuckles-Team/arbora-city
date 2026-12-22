# CITY-AGENTS — The inhabitants: registered agents, their routines, runs, memory and standing

Owner: arbora-city. Cross-repo IDs: `ARBORA-OPS-R912` (agent library), `ARBORA-OPS-R023` (agent and task operations), `ARBORA-OPS-R021.4` (run reads), `ARBORA-OPS-R022.2.2` and `ARBORA-OPS-R022.2.9` (schedules), `ARBORA-OPS-R024.4`, `ARBORA-OPS-R844` and `ARBORA-OPS-R845` (memory), `ARBORA-OPS-R954` and `ARBORA-OPS-R955` (skill measures and evaluation), `ARBORA-OPS-R020.6.7` and `ARBORA-FLEET-R041.16` (packs), `ARBORA-OPS-R960` (observer events).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City inhabitants
Part: city.agents — Inhabitants
Depends-on: CITY-MAPPING-R002.24, CITY-SOURCE-R004, CITY-WORLD-R006, CITY-TRAFFIC-R008.4

## Outcome

Every character that stands for an agent is a real registered agent. What it does is what Arbora says it does: its scheduled loops are its routines, its live run is its task, its stored memory is its satchel, its pack is its faction and its evaluation score is its standing. Anything it says is text the platform produced. People without an agent behind them are scenery and say so. Nobody fights.

## User Scenarios & Testing

### User Story 1 - An operator reads the fleet of agents as a town (Priority: P1)

An operator wants to know who is working, who is waiting and who is idle without opening a table.

**Acceptance Scenarios**:

1. **Given** an agent with a run in state `active`, **When** its step event names a tool, **Then** its citizen walks to that tool's building and works there.
2. **Given** an agent whose run waits for approval, **When** the operator looks at the street, **Then** the citizen stands at the approval's door with an age badge.
3. **Given** a scheduled loop due in 60 seconds, **When** the operator watches, **Then** the agent's citizen waits at its work door.

### User Story 2 - Scenery never passes for an agent (Priority: P2)

A visitor must not take a background pedestrian for a working agent.

**Acceptance Scenarios**:

1. **Given** a district with a crowd, **When** the visitor clicks a pedestrian of the crowd, **Then** nothing is selected and the legend names them scenery.

### Edge Cases

- A read refused with `SCOPE_REQUIRED` keeps the last roster and names the code.
- More than 200 registered agents show 200 rigs and one counted `+N registered` board.
- A pack that Arbora does not link to an agent leaves the agent `Unaffiliated`.
- A missing score, schedule or memory namespace reads `no data` in the inspector, never a default.

## Requirements

- **FR-001**: One citizen per registered agent, with an id-seeded look and the registry name. Rows: `CITY-AGENTS-R001.1`, `CITY-AGENTS-R001.2`, `CITY-AGENTS-R001.3`.
- **FR-002**: Faction is the agent pack. Rows: `CITY-AGENTS-R002`.
- **FR-003**: Routines are the scheduled loops. Rows: `CITY-AGENTS-R003.1`, `CITY-AGENTS-R003.2`, `CITY-AGENTS-R003.3`.
- **FR-004**: The current task is the live run. Rows: `CITY-AGENTS-R004.1`, `CITY-AGENTS-R004.2`, `CITY-AGENTS-R004.3`.
- **FR-005**: Memory is read through Arbora and never written. Rows: `CITY-AGENTS-R005.1`, `CITY-AGENTS-R005.2`.
- **FR-006**: Reputation is the evaluation score. Rows: `CITY-AGENTS-R006`.
- **FR-007**: Speech is served text only. Rows: `CITY-AGENTS-R007.1`, `CITY-AGENTS-R007.2`.
- **FR-008**: Crowds are marked scenery. Rows: `CITY-AGENTS-R008`.
- **FR-009**: Movement, hand-offs, honest degradation, no harm, determinism and the inspector. Rows: `CITY-AGENTS-R009`, `CITY-AGENTS-R010`, `CITY-AGENTS-R011`, `CITY-AGENTS-R012`, `CITY-AGENTS-R013`, `CITY-AGENTS-R014`.
- **FR-010**: What an agent made stands in the city. Rows: `CITY-AGENTS-R015`.
- **FR-011**: Hot-path proof: watch a real run and open what it made. Rows: `CITY-AGENTS-R016`.

## Success Criteria

- **SC-001**: The citizen count equals the registry count for any fixture of 0 to 1000 agents. Rows: `CITY-AGENTS-R001.1`.
- **SC-002**: Zero citizens move in live mode without an event. Rows: `CITY-AGENTS-R004.2`, `CITY-AGENTS-R013`.
- **SC-003**: Zero speech strings originate in the city. Rows: `CITY-AGENTS-R007.2`.
- **SC-004**: Zero agent or pack names appear in `src/engine/`. Rows: `CITY-AGENTS-R001.2`.
- **SC-005**: Every scenery pedestrian is listed in the legend as scenery. Rows: `CITY-AGENTS-R008`.

## Assumptions

- `ARBORA-OPS-R912` serves the agent library and `ARBORA-OPS-R023` serves the task reads.
- Every read the rows need is cited by its owning arbora row: the agent pack link, the schedule fields, the task record, the memory namespace and the per-agent evaluation score.

## Why a new spec

Search: `git grep -n "citizen\|npc\|agent" -- specs`. `CITY-WORLD-R005` pins the 17-character population and `CITY-WORLD-R006` owns the state table; `CITY-WORLD-R022` owns the dialogue panel; `CITY-TRAFFIC-R008` owns routing and the schedule machine; `CITY-MAPPING-R002.24` says only that agents are citizens. No spec owns what a registered agent's routines, task, memory, faction, standing and speech are. This spec owns that mapping and reuses the others. `CITY-WORLD-R022` gains the rule of `CITY-AGENTS-R007.2` through its owning change.

## Scope and interfaces

Owned: the roster, the look, the faction, the routine, task, memory and score forms, the speech rule, the scenery crowd and the inspector. Not owned: the run reads and events (arbora), the facts (medulla), the state table (`CITY-WORLD-R006`), the router (`CITY-TRAFFIC`), the control writes (`CITY-CONTROL`).
