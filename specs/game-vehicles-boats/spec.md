# GAME-VEHICLES-BOATS — Boat types, water physics, and boat controls

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Boat Vehicles
Depends-on: [GAME-MCP-VEHICLE](mcp-vehicle/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a boat type (Priority: P1)

The system the game defines a boat with speed, handling, and capacity..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Simulate water resistance (Priority: P2)

The system the game applies water resistance to slow the boat..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `distance > 5` is true, `enter.ts` takes the early exit `return false` and goes no further (R002).
- When `boatState.passengerCount >= capacity` is true, `passengers.ts` takes the early exit `return false` and goes no further (R007).
- A request to define a boat type with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to enter a boat with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Define a boat type.. Rows: `GAME-VEHICLES-BOATS-R001`.
- **FR-002**: Enter a boat.. Rows: `GAME-VEHICLES-BOATS-R002`.
- **FR-003**: Exit a boat.. Rows: `GAME-VEHICLES-BOATS-R003`.
- **FR-004**: Steer a boat.. Rows: `GAME-VEHICLES-BOATS-R004`.
- **FR-005**: Control boat throttle.. Rows: `GAME-VEHICLES-BOATS-R005`.
- **FR-006**: Simulate water resistance.. Rows: `GAME-VEHICLES-BOATS-R006`.
- **FR-007**: Spawn passengers.. Rows: `GAME-VEHICLES-BOATS-R007`.
- **FR-008**: Boat collision.. Rows: `GAME-VEHICLES-BOATS-R008`.

## Success Criteria

- **SC-001**: Define a boat type.. Rows: `GAME-VEHICLES-BOATS-R001`.
- **SC-002**: Enter a boat.. Rows: `GAME-VEHICLES-BOATS-R002`.
- **SC-003**: Exit a boat.. Rows: `GAME-VEHICLES-BOATS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-VEHICLES-BOATS capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: vehicles bind to ship class following the run kind; the analogy row is `CITY-VOYAGE-R002`.

Owned behavior: Boat system manages all boat-type vehicles. The system handles boat types, water physics, boat steering, engine throttle, and passenger capacity..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-VEHICLES-BOATS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-VEHICLES-BOATS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-VEHICLES-BOATS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-VEHICLES-BOATS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-VEHICLES-BOATS-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-VEHICLES-BOATS-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-VEHICLES-BOATS-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-VEHICLES-BOATS-R008 | Section 8 | T-1008 |  |
