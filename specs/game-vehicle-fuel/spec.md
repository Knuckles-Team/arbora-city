# GAME-VEHICLE-FUEL — Fuel system, fuel consumption, and fuel stations

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Vehicle Fuel
Depends-on: [GAME-MCP-VEHICLE](mcp-vehicle/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define fuel capacity (Priority: P1)

The system the game defines fuel capacity for a vehicle..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to define fuel capacity with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to consume fuel with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to display fuel gauge with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to refuel at station with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define fuel capacity.. Rows: `GAME-VEHICLE-FUEL-R001`.
- **FR-002**: Consume fuel.. Rows: `GAME-VEHICLE-FUEL-R002`.
- **FR-003**: Display fuel gauge.. Rows: `GAME-VEHICLE-FUEL-R003`.
- **FR-004**: Refuel at station.. Rows: `GAME-VEHICLE-FUEL-R004`.
- **FR-005**: Run out of fuel.. Rows: `GAME-VEHICLE-FUEL-R005`.

## Success Criteria

- **SC-001**: Define fuel capacity.. Rows: `GAME-VEHICLE-FUEL-R001`.
- **SC-002**: Consume fuel.. Rows: `GAME-VEHICLE-FUEL-R002`.
- **SC-003**: Display fuel gauge.. Rows: `GAME-VEHICLE-FUEL-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-VEHICLE-FUEL capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: vehicles bind to ship class following the run kind; the analogy row is `CITY-VOYAGE-R002`.

Owned behavior: Fuel system manages vehicle fuel. The system handles fuel consumption, fuel gauge, fuel stations, and fuel refilling..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-VEHICLE-FUEL-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-VEHICLE-FUEL-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-VEHICLE-FUEL-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-VEHICLE-FUEL-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-VEHICLE-FUEL-R005 | Section 5 | T-1005 |  |
