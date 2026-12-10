# CITY-VOYAGE — Work in flight: ships, gates, jumps, wormholes, docking and fuel

Owner: arbora-city. Cross-repo IDs: `ARBORA-OPS-R960` (observer events), `ARBORA-OPS-R916.1` (tool calls), `ARBORA-OPS-R021.4.1` (run reads), `ARBORA-OPS-R021.4.5` (per-run read), `ARBORA-OPS-R033` (multiplexer), `ARBORA-A2A-R002` (A2A routing), `ARBORA-OPS-R018.2.2` (federated queries), `ARBORA-OPS-R020.4` (drift), `ARBORA-OPS-R007.2` (plan and confirm).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City voyage view
Part: city.voyage — Voyages
Depends-on: CITY-UNIVERSE-R003, CITY-MAPPING-R001, CITY-SOURCE-R004, ARBORA-OPS-R960

## Outcome

Every unit of work in flight between two places is a ship. Its class follows the run kind, its fuel is the run's real budget, and it passes gates, jumps and wormholes, docks at Arbora's door and lands on the planet it serves. No ship exists without an event, and nothing is destroyed.

## User Scenarios & Testing

### User Story 1 - An operator sees work in flight and its budget (Priority: P1)

An operator watches runs as ships and reads their remaining budget at a glance.

**Acceptance Scenarios**:

1. **Given** a run that has used 95 percent of its token budget, **When** the operator looks at its ship, **Then** the tank shows 1 red flashing segment.
2. **Given** a run with no declared budget, **When** the operator looks at its ship, **Then** there is no gauge and the label reads `no budget`.

### User Story 2 - An operator sees admission and refusals (Priority: P1)

An operator sees which calls dock and which are turned away, with the real code.

**Acceptance Scenarios**:

1. **Given** an `admission` event refused with `SCOPE_REQUIRED`, **When** it arrives, **Then** the ship turns away and the placard reads `SCOPE_REQUIRED`.

### User Story 3 - A caller launches a planned run (Priority: P2)

A caller previews a plan, sees the ship on the pad and confirms it.

**Acceptance Scenarios**:

1. **Given** a preview with a `plan_ref`, **When** the caller confirms, **Then** the ship departs; **When** the plan expired, **Then** the ship is scrubbed with `PLAN_EXPIRED`.

### Edge Cases

- An empty stream draws no ships.
- A kind with no class is an unclassed shuttle with one feed line.
- Over 400 ships merge into convoys without changing the simulation.

## Requirements

- **FR-001**: Work in flight is a ship with one explicit lifecycle and no filler. Rows: `CITY-VOYAGE-R001.1`, `CITY-VOYAGE-R001.2`.
- **FR-002**: Ship class follows the run kind. Rows: `CITY-VOYAGE-R002.1`, `CITY-VOYAGE-R002.2`, `CITY-VOYAGE-R002.3`, `CITY-VOYAGE-R002.4`.
- **FR-003**: Fuel is the run budget. Rows: `CITY-VOYAGE-R003.1`, `CITY-VOYAGE-R003.2`.
- **FR-004**: Gates, jumps and wormholes are routes. Rows: `CITY-VOYAGE-R004.1`, `CITY-VOYAGE-R004.2`, `CITY-VOYAGE-R004.3`.
- **FR-005**: Admission is docking. Rows: `CITY-VOYAGE-R005.1`, `CITY-VOYAGE-R005.2`, `CITY-VOYAGE-R005.3`.
- **FR-006**: Launch, flight, fan-out, rovers and drones. Rows: `CITY-VOYAGE-R006.1`, `CITY-VOYAGE-R006.2`, `CITY-VOYAGE-R006.3`, `CITY-VOYAGE-R006.4`.
- **FR-007**: Fleets stay readable. Rows: `CITY-VOYAGE-R007.1`.

## Success Criteria

- **SC-001**: An empty event log draws zero ships. Rows: `CITY-VOYAGE-R001.2`.
- **SC-002**: Zero connector names appear in `src/engine/voyage/`. Rows: `CITY-VOYAGE-R001.2`.
- **SC-003**: Every refusal code shown equals the served code. Rows: `CITY-VOYAGE-R005.2`.
- **SC-004**: The fuel gauge equals `1 - tokens_used / token_budget` for every run with a budget. Rows: `CITY-VOYAGE-R003.1`.

## Assumptions

- Arbora serves the reads of `contracts/arbora-reads.md`; each row cites the arbora row that serves its read, and a form degrades to its stated unknown state when a read is refused.
- Bodies (planets, moons, stations) come from `CITY-UNIVERSE`.

## Why a new spec

`CITY-MAPPING` shows each call as a van, a bus or an aircraft inside one city. This spec owns the same events at the scale between planets, plus fuel and the routes that cross tenants. It reads the same events and never a second source.

## Scope and interfaces

Owned: the ship lifecycle, the four classes, fuel, gates, jumps, wormholes, docking, launch, flight arcs, squadrons, rovers, drones and the convoy cap. Not owned: the reads (arbora), the bodies (`CITY-UNIVERSE`), the city-scale forms (`CITY-MAPPING`), the models (`CITY-KIT`), sound (`CITY-AUDIO`), the render budget (`CITY-PERF`).
