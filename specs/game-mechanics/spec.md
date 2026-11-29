# GAME-MECHANICS — NPC behavior, wanted system, vehicle theft, and missions

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Game Mechanics
Depends-on: [GAME-SIMULATION](../city-simulation/spec.md) R005 (citizen pool).
References: [GAME-FPS](../fps-gameplay/spec.md), [GAME-AUDIO](../audio/spec.md), [GAME-UI](../ui/spec.md)

## User Scenarios & Testing

### User Story 1 - The player can steal a vehicle (Priority: P1)

The player approaches a vehicle on a road. The player presses the interact key. The player enters the vehicle. The player controls the vehicle with the same keyboard input.

**Acceptance Scenarios**:

1. **Given** the player is near a vehicle, **When** the player presses the interact key, **Then** the camera switches to a driving mode and the vehicle moves with keyboard input.

### User Story 2 - The player earns a wanted level (Priority: P1)

The player shoots at a civilian. The game detects the hostile action. The wanted level increases. Civilians near the player flee.

**Acceptance Scenarios**:

1. **Given** the player shoots at a civilian, **When** the hit is registered, **Then** the wanted level increases by one and the civilian changes to a fleeing state.

### Edge Cases

- When `state.level >= 5` is true, `wanted.ts` takes the early exit `return state` and goes no further (R001).
- When `state.level >= 5` is true, `wanted.ts` takes the early exit `return state` and goes no further (R001.1).
- When `state.level >= 5` is true, `wanted.ts` takes the early exit `return state` and goes no further (R002).
- When `dist <= radius` is true, `flee.ts` takes the early exit `return { ...citizen, fleeing: true }` and goes no further (R004).

## Requirements

- **FR-001**: The game tracks a wanted level from zero to five. Each level increases the frequency of police responses. Rows: `GAME-MECHANICS-R001`.
- **FR-002**: The game escalates the wanted level when the player performs a hostile action. A hostile action is a successful hit on a civilian. Rows: `GAME-MECHANICS-R002`.
- **FR-003**: The game spawns police units when the wanted level is above zero. The number of units equals the wanted level. Rows: `GAME-MECHANICS-R003`.
- **FR-004**: The game spawns civilian flee states when the wanted level is at or above one. Civilians within fifty tiles of the player switch to flee. Rows: `GAME-MECHANICS-R004`.
- **FR-005**: The game allows the player to enter a vehicle when within two tiles of it. The vehicle becomes controlled by the player. Rows: `GAME-MECHANICS-R005`.
- **FR-006**: The game controls the vehicle with the same keyboard input as the player character. The vehicle accelerates forward on w, brakes on s, and turns on a and d. Rows: `GAME-MECHANICS-R006`.
- **FR-007**: The game provides a mission structure. A mission is a sequence of objectives with check conditions. The game tracks mission progress. Rows: `GAME-MECHANICS-R007`.

## Success Criteria

- **SC-001**: The wanted level resets to zero after five minutes of no hostile actions. Rows: `GAME-MECHANICS-R001.1`.
- **SC-002**: A civilian flees within one second of a hostile action near it. Rows: `GAME-MECHANICS-R004.1`.
- **SC-003**: The player enters a vehicle within two tiles and exits with the e key. Rows: `GAME-MECHANICS-R005.1`.

## Assumptions

- The wanted level decay timer starts from zero each time a hostile action occurs.
- Police units are represented as NPC models that move toward the player.
- Vehicle physics are simplified: forward speed, turn rate, and brake force only.

## Why a new spec

No existing spec owns NPC behavior trees, wanted level state, police spawning, civilian flee logic, vehicle theft, or mission tracking. The simulation spec owns citizen movement only. This spec owns the game logic layer that sits on top of the simulation.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: wanted level state machine, police spawning, civilian flee states, vehicle entry and driving, mission system.
Dependencies: the simulation (GAME-SIMULATION-R005) provides the citizen pool and tile map. The FPS module (GAME-FPS-R005) provides the raycast for hit detection. The audio module (GAME-AUDIO) provides sound feedback. The UI module (GAME-UI) provides the wanted stars display.
Non-goals: damage calculations, health systems, inventory management, save and load, cutscenes.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MECHANICS-R001 | Section 3 | T-301 |  |
| FR-002 | GAME-MECHANICS-R002 | Section 4 | T-302 |  |
| FR-003 | GAME-MECHANICS-R003 | Section 5 | T-303 |  |
| FR-004 | GAME-MECHANICS-R004 | Section 6 | T-304 |  |
| FR-005 | GAME-MECHANICS-R005 | Section 7 | T-305 |  |
| FR-006 | GAME-MECHANICS-R006 | Section 8 | T-306 |  |
| FR-007 | GAME-MECHANICS-R007 | Section 9 | T-307 |  |
