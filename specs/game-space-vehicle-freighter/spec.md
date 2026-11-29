# GAME-SPACE-VEHICLE-FREIGHTER — Freighter spacecraft with 20-200 tons mass, Medium speed, 50-500 cargo, 4-10 crew

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Freighter Class
Depends-on: [GAME-SPACE-VEHICLE-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a freighter spacecraft. (Priority: P1)

The system freighter: 20-200 tons, medium speed, 50-500 cargo, 4-10 crew — bulk transport, supply runs..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define freighter class., **Then** the system defines a freighter spacecraft class..
2. **Given** the system is initialized, **When** set freighter mass., **Then** the system sets mass parameters for freighter..
3. **Given** the system is initialized, **When** set freighter speed., **Then** the system sets speed parameters for freighter..
4. **Given** the system is initialized, **When** set freighter cargo., **Then** the system sets cargo capacity for freighter..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define freighter class with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set freighter mass with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set freighter speed with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to set freighter cargo with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define freighter class.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R001`.
- **FR-002**: Set freighter mass.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R002`.
- **FR-003**: Set freighter speed.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R003`.
- **FR-004**: Set freighter cargo.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R004`.
- **FR-005**: Set freighter crew.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R005`.
- **FR-006**: Set freighter fuel.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R006`.

## Success Criteria

- **SC-001**: Define freighter class.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R001`.
- **SC-002**: Set freighter mass.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R002`.
- **SC-003**: Set freighter speed.. Rows: `GAME-SPACE-VEHICLE-FREIGHTER-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SPACE-VEHICLE-FREIGHTER capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: navigation of the universe binds to its navigable and honest descent; the analogy row is `CITY-UNIVERSE-R005`.

Owned behavior: freighter: 20-200 tons, Medium speed, 50-500 cargo, 4-10 crew — Bulk transport, supply runs..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SPACE-VEHICLE-FREIGHTER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SPACE-VEHICLE-FREIGHTER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SPACE-VEHICLE-FREIGHTER-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SPACE-VEHICLE-FREIGHTER-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SPACE-VEHICLE-FREIGHTER-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-SPACE-VEHICLE-FREIGHTER-R006 | Section 6 | T-1006 |  |
