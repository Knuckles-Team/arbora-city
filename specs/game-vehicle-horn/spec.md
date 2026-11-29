# GAME-VEHICLE-HORN — Vehicle horn sound, horn activation, and horn duration

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Vehicle Horn
Depends-on: [GAME-MCP-VEHICLE](mcp-vehicle/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Activate vehicle horn (Priority: P1)

The system the game activates the vehicle horn sound..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!state.active` is true, `vehicle-horn.ts` takes the early exit `return false` and goes no further (R001).
- When `!state.active` is true, `vehicle-horn.ts` takes the early exit `return false` and goes no further (R002).
- When `!state.active` is true, `vehicle-horn.ts` takes the early exit `return false` and goes no further (R003).
- A request to activate vehicle horn with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Activate vehicle horn.. Rows: `GAME-VEHICLE-HORN-R001`.
- **FR-002**: Deactivate vehicle horn.. Rows: `GAME-VEHICLE-HORN-R002`.
- **FR-003**: Set horn duration.. Rows: `GAME-VEHICLE-HORN-R003`.

## Success Criteria

- **SC-001**: Activate vehicle horn.. Rows: `GAME-VEHICLE-HORN-R001`.
- **SC-002**: Deactivate vehicle horn.. Rows: `GAME-VEHICLE-HORN-R002`.
- **SC-003**: Set horn duration.. Rows: `GAME-VEHICLE-HORN-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-VEHICLE-HORN capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: vehicles bind to ship class following the run kind; the analogy row is `CITY-VOYAGE-R002`.

Owned behavior: Horn system manages vehicle horn functionality. The system handles horn sound playback, horn activation input, and horn duration control..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-VEHICLE-HORN-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-VEHICLE-HORN-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-VEHICLE-HORN-R003 | Section 3 | T-1003 |  |
