# GAME-SIMULATION — Procedural city generation and simulation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: City Engine
Depends-on: [GAME-PLATFORM](../platform/spec.md) R002 (thread split).
References: [GAME-FPS](../fps-gameplay/spec.md), [GAME-MECHANICS](../game-mechanics/spec.md)

## User Scenarios & Testing

### User Story 1 - The game generates a playable city (Priority: P1)

The player starts a new game. The game produces a tile map with zones, roads, and terrain. The player can walk through the generated city.

**Acceptance Scenarios**:

1. **Given** the game starts, **When** the city generates, **Then** the tile map contains at least one residential zone, one commercial zone, and one road network.

### User Story 2 - The simulation runs over time (Priority: P1)

The simulation advances citizen positions, traffic flow, and building status every tick. The player observes changes in the city.

**Acceptance Scenarios**:

1. **Given** a city with five hundred citizens, **When** the simulation runs for one hundred ticks, **Then** the citizens have moved to new tile positions and the city data has changed.

### Edge Cases

- When `zones[i] === 3 && !visited[i]` is true, `roads.ts` takes the early exit `return false` and goes no further (R003).
- A request to tile map creation with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to load time with a missing or invalid input is refused and leaves the game state unchanged (R001.1).
- A request to terrain generation with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: The game creates a square tile map of 512 by 512 tiles. Each tile holds a zone type, an elevation value, and a road flag. Rows: `GAME-SIMULATION-R001`.
- **FR-002**: The game generates terrain height with a single-pass noise function. Elevation values must range from zero to ten. Rows: `GAME-SIMULATION-R002`.
- **FR-003**: The game places road tiles along a grid pattern and connects all tiles in the grid. Rows: `GAME-SIMULATION-R003`.
- **FR-004**: The game assigns zone types to non-road tiles. The ratio must be at least two residential tiles for every one commercial tile. Rows: `GAME-SIMULATION-R004`.
- **FR-005**: The game initializes a citizen pool. Each citizen has a home tile, a work tile, and a current position on the tile map. Rows: `GAME-SIMULATION-R005`.
- **FR-006**: The game advances citizen movement each tick. A citizen moves one tile toward its destination if the tile is accessible. Rows: `GAME-SIMULATION-R006`.

## Success Criteria

- **SC-001**: The tile map is 512 by 512 tiles and loads within two hundred milliseconds. Rows: `GAME-SIMULATION-R001.1`.
- **SC-002**: The citizen pool contains at least one thousand citizens at start. Rows: `GAME-SIMULATION-R005.1`.
- **SC-003**: A citizen reaches its destination within one hundred ticks. Rows: `GAME-SIMULATION-R006.1`.

## Assumptions

- The tile map uses a 2D grid, not a hex grid.
- Citizens use a simple Manhattan path (move along axes only). A* pathfinding is out of scope for the initial build.

## Why a new spec

No existing spec owns tile map generation, terrain creation, zone assignment, citizen simulation, or the simulation loop. The platform spec owns thread infrastructure only. The simulation spec owns the city state and its evolution over time.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: tile map creation, terrain generation, zone assignment, road placement, citizen initialization, and the per-tick simulation update.
Dependencies: the simulation thread is provided by `GAME-PLATFORM-R002`. The simulation state is read by the renderer (GAME-FPS) and by the game mechanics (GAME-MECHANICS).
Non-goals: procedural building models (handled by the renderer), NPC AI (handled by GAME-MECHANICS), save and load (handled by GAME-PIPELINE).

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SIMULATION-R001 | Section 3 | T-101 |  |
| FR-002 | GAME-SIMULATION-R002 | Section 4 | T-102 |  |
| FR-003 | GAME-SIMULATION-R003 | Section 5 | T-103 |  |
| FR-004 | GAME-SIMULATION-R004 | Section 6 | T-104 |  |
| FR-005 | GAME-SIMULATION-R005 | Section 7 | T-105 |  |
| FR-006 | GAME-SIMULATION-R006 | Section 8 | T-106 |  |
