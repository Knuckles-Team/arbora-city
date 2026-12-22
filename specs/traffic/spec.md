# CITY-TRAFFIC — Roads, junctions and multimodal traffic

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City traffic
Part: city.engine — City engine

## Outcome

Roads come in real classes sized by traffic need. Junctions join every class without gaps. Vehicles follow lanes, obey control and queue into congestion, and never jump. People route across walking, buses, trains and planes.

## User Scenarios & Testing

### User Story 1 - Roads look like a real network (Priority: P1)

A viewer sees highways, boulevards, country roads and dirt tracks where traffic need puts them, joined by clean junctions and bridges.

**Acceptance Scenarios**:

1. **Given** a busy edge, **When** classes are assigned, **Then** it becomes a freeway joined by ramps.
2. **Given** a freeway crossing a two-lane road, **When** the network builds, **Then** an overpass with 5.5 m clearance carries it.

### User Story 2 - Vehicles move believably (Priority: P1)

A viewer watches vehicles follow lanes, stop at lights and queue.

**Acceptance Scenarios**:

1. **Given** 200 vehicles on a grid, **When** 300 s pass, **Then** no vehicle jumps and no light is run.

### User Story 3 - People take transit (Priority: P2)

A viewer sees citizens walk to a bus stop and ride when that is faster.

**Acceptance Scenarios**:

1. **Given** a bus trip faster than walking, **When** a citizen plans a trip, **Then** they ride the bus with one transfer.

### User Story 4 - Traffic fills the network and routes around trouble (Priority: P2)

A viewer sees a seeded fleet of vehicles spread along the roads and take another way when an edge jams or a work zone closes it.

**Acceptance Scenarios**:

1. **Given** seed 42, **When** traffic generates, **Then** at most 500 vehicles stand on road edges with 2 or fewer per edge.
2. **Given** a congested edge, **When** the router runs, **Then** vehicles on its approaches take a path that avoids it.

### User Story 5 - People walk through a dug tunnel (Priority: P2)

A player digs a way through a hill between two parts of a settlement. Citizens start to use it, and stop when it falls in.

**Acceptance Scenarios**:

1. **Given** a tunnel with a clear way of 2 m, **When** the next minute passes, **Then** a citizen takes the short way.
2. **Given** a collapse, **When** a citizen is on the way, **Then** the citizen turns and takes another way.

### Edge Cases

- A pinned edge keeps its class through reclassification.
- A disconnected point returns `NO_ROUTE`.
- A tight crossing builds a stack, not a cloverleaf.

## Requirements

- **FR-001**: Twelve road classes with lanes, widths, limits and tiles. Rows: `CITY-TRAFFIC-R001`.
- **FR-002**: Classes follow traffic need and keep pins. Rows: `CITY-TRAFFIC-R002`.
- **FR-003**: Watertight lane-matched junctions, grade separation and control. Rows: `CITY-TRAFFIC-R003`, `CITY-TRAFFIC-R004`, `CITY-TRAFFIC-R005`.
- **FR-004**: Lane-following vehicles with real congestion and no jumps. Rows: `CITY-TRAFFIC-R006`.
- **FR-005**: Multimodal trip planning. Rows: `CITY-TRAFFIC-R007`.
- **FR-006**: Pedestrians walk a navmesh with hierarchical routing, crowd avoidance and event-driven schedules. Rows: `CITY-TRAFFIC-R008.7`, `CITY-TRAFFIC-R008.8`, `CITY-TRAFFIC-R008.1`, `CITY-TRAFFIC-R008.2`, `CITY-TRAFFIC-R008.3`, `CITY-TRAFFIC-R008.4`, `CITY-TRAFFIC-R008.5`, `CITY-TRAFFIC-R008.6`.

- **FR-007**: Seeded, capped traffic generation and rerouting around congestion and closed edges. Rows: `CITY-TRAFFIC-R009`, `CITY-TRAFFIC-R010`.
- **FR-008**: Walkable tiles on a planet come from the field, with layers for caves, and follow each edit. Rows: `CITY-TRAFFIC-R011.1`–`CITY-TRAFFIC-R011.4`.

## Success Criteria

- **SC-001**: Zero tick displacements exceed the speed bound in the 300 s run. Rows: `CITY-TRAFFIC-R006`.
- **SC-002**: Zero open boundary edges at any junction. Rows: `CITY-TRAFFIC-R003`.
- **SC-003**: No two crowd agents closer than 0.6 m. Rows: `CITY-TRAFFIC-R008.3`.

- **SC-004**: No vehicle reroutes twice within 30 s and none is routed onto a closed edge. Rows: `CITY-TRAFFIC-R010`.
- **SC-005**: A local dig changes the paths within 1 s. Rows: `CITY-TRAFFIC-R011.2`.

## Assumptions

- Event rates per edge come from `CITY-SOURCE-R004`.

## Why a new spec

Overstory's `OVERSTORY-CITY-R036`, `R060`, `R095`, `R104`, `R105` and `R107` cover road tiers, transit and congestion but leave gaps and jumps. This spec owns the road classes, junctions, control, vehicle flow and trip planning; the supersede table maps those rows here.

## Scope and interfaces

Owned: road classes, assignment, junctions, interchanges, control, flow, transit, seeded traffic generation and rerouting around congestion. Not owned: road tile meshes (`CITY-KIT-R014.7`).
