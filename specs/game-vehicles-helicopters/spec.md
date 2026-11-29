# GAME-VEHICLES-HELI — Helicopter types, flight physics, and helicopter weapons

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Helicopter Vehicles
Depends-on: [GAME-MCP-VEHICLE](mcp-vehicle/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a helicopter type (Priority: P1)

The system the game defines a helicopter with max altitude, speed, and weapon types..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Fire helicopter weapons (Priority: P2)

The system the game fires mounted weapons from the helicopter..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `distance > 8` is true, `enter.ts` takes the early exit `return false` and goes no further (R002).
- When `obstacles.length > 0` is true, `land.ts` takes the early exit `return false` and goes no further (R004).
- When `heliType.weapons.length === 0` is true, `fire.ts` takes the early exit `return [{ hit: false, damage: 0 }]` and goes no further (R006).
- A request to define a helicopter type with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Define a helicopter type.. Rows: `GAME-VEHICLES-HELI-R001`.
- **FR-002**: Enter a helicopter.. Rows: `GAME-VEHICLES-HELI-R002`.
- **FR-003**: Take off helicopter.. Rows: `GAME-VEHICLES-HELI-R003`.
- **FR-004**: Land a helicopter.. Rows: `GAME-VEHICLES-HELI-R004`.
- **FR-005**: Rotate helicopter.. Rows: `GAME-VEHICLES-HELI-R005`.
- **FR-006**: Fire helicopter weapons.. Rows: `GAME-VEHICLES-HELI-R006`.

## Success Criteria

- **SC-001**: Define a helicopter type.. Rows: `GAME-VEHICLES-HELI-R001`.
- **SC-002**: Enter a helicopter.. Rows: `GAME-VEHICLES-HELI-R002`.
- **SC-003**: Take off helicopter.. Rows: `GAME-VEHICLES-HELI-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-VEHICLES-HELI capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: vehicles bind to ship class following the run kind; the analogy row is `CITY-VOYAGE-R002`.

Owned behavior: Helicopter system manages all helicopter-type vehicles. The system handles helicopter types, flight physics, controls, and mounted weapons..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-VEHICLES-HELI-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-VEHICLES-HELI-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-VEHICLES-HELI-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-VEHICLES-HELI-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-VEHICLES-HELI-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-VEHICLES-HELI-R006 | Section 6 | T-1006 |  |
