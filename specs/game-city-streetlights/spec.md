# GAME-CITY-STREETLIGHTS — Street light placement, street light types, and street light controls

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Street Lights
Depends-on: [GAME-CITY-ROADS](city-roads/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Place street lights (Priority: P1)

The system the game places street lights along road segments..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to place street lights with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to define street light type with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to toggle street lights with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to dim street lights with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Place street lights.. Rows: `GAME-CITY-STREETLIGHTS-R001`.
- **FR-002**: Define street light type.. Rows: `GAME-CITY-STREETLIGHTS-R002`.
- **FR-003**: Toggle street lights.. Rows: `GAME-CITY-STREETLIGHTS-R003`.
- **FR-004**: Dim street lights.. Rows: `GAME-CITY-STREETLIGHTS-R004`.
- **FR-005**: Power outage street lights.. Rows: `GAME-CITY-STREETLIGHTS-R005`.

## Success Criteria

- **SC-001**: Place street lights.. Rows: `GAME-CITY-STREETLIGHTS-R001`.
- **SC-002**: Define street light type.. Rows: `GAME-CITY-STREETLIGHTS-R002`.
- **SC-003**: Toggle street lights.. Rows: `GAME-CITY-STREETLIGHTS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CITY-STREETLIGHTS capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: street power binds to fleet health as street power; the analogy row is `CITY-MAPPING-R002.2`.

Owned behavior: Street light system manages street lighting. The system handles street light placement along roads, street light types, street light switching, and street light coverage..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CITY-STREETLIGHTS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CITY-STREETLIGHTS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CITY-STREETLIGHTS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CITY-STREETLIGHTS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-CITY-STREETLIGHTS-R005 | Section 5 | T-1005 |  |
