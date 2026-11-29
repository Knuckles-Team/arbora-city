# GAME-VEHICLE-DOORS — Vehicle door open/close, door state tracking, and door collision

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Vehicle Doors
Depends-on: [GAME-MCP-VEHICLE](mcp-vehicle/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Open vehicle door (Priority: P1)

The system the game opens a vehicle door..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to open vehicle door with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to close vehicle door with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to track door state with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to check door collision with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Open vehicle door.. Rows: `GAME-VEHICLE-DOORS-R001`.
- **FR-002**: Close vehicle door.. Rows: `GAME-VEHICLE-DOORS-R002`.
- **FR-003**: Track door state.. Rows: `GAME-VEHICLE-DOORS-R003`.
- **FR-004**: Check door collision.. Rows: `GAME-VEHICLE-DOORS-R004`.

## Success Criteria

- **SC-001**: Open vehicle door.. Rows: `GAME-VEHICLE-DOORS-R001`.
- **SC-002**: Close vehicle door.. Rows: `GAME-VEHICLE-DOORS-R002`.
- **SC-003**: Track door state.. Rows: `GAME-VEHICLE-DOORS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-VEHICLE-DOORS capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: vehicles bind to ship class following the run kind; the analogy row is `CITY-VOYAGE-R002`.

Owned behavior: Door system manages vehicle doors. The system handles door open/close animation, door state tracking (open/closed/locked), and door collision with the world..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-VEHICLE-DOORS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-VEHICLE-DOORS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-VEHICLE-DOORS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-VEHICLE-DOORS-R004 | Section 4 | T-1004 |  |
