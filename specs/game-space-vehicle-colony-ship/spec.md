# GAME-SPACE-VEHICLE-COLONY-SHIP — Colony Ship spacecraft with 500-5000 tons mass, Medium speed, 1000+ cargo, 50-200 crew

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Colony Ship Class
Depends-on: [GAME-SPACE-VEHICLE-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a colony-ship spacecraft. (Priority: P1)

The system colony-ship: 500-5000 tons, medium speed, 1000+ cargo, 50-200 crew — planetary colonization, migration..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define colony-ship class., **Then** the system defines a colony-ship spacecraft class..
2. **Given** the system is initialized, **When** set colony-ship mass., **Then** the system sets mass parameters for colony-ship..
3. **Given** the system is initialized, **When** set colony-ship speed., **Then** the system sets speed parameters for colony-ship..
4. **Given** the system is initialized, **When** set colony-ship cargo., **Then** the system sets cargo capacity for colony-ship..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define colony-ship class with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set colony-ship mass with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set colony-ship speed with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to set colony-ship cargo with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define colony-ship class.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R001`.
- **FR-002**: Set colony-ship mass.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R002`.
- **FR-003**: Set colony-ship speed.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R003`.
- **FR-004**: Set colony-ship cargo.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R004`.
- **FR-005**: Set colony-ship crew.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R005`.
- **FR-006**: Set colony-ship fuel.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R006`.

## Success Criteria

- **SC-001**: Define colony-ship class.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R001`.
- **SC-002**: Set colony-ship mass.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R002`.
- **SC-003**: Set colony-ship speed.. Rows: `GAME-SPACE-VEHICLE-COLONY-SHIP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SPACE-VEHICLE-COLONY-SHIP capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: navigation of the universe binds to its navigable and honest descent; the analogy row is `CITY-UNIVERSE-R005`.

Owned behavior: colony-ship: 500-5000 tons, Medium speed, 1000+ cargo, 50-200 crew — Planetary colonization, migration..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SPACE-VEHICLE-COLONY-SHIP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SPACE-VEHICLE-COLONY-SHIP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SPACE-VEHICLE-COLONY-SHIP-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SPACE-VEHICLE-COLONY-SHIP-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SPACE-VEHICLE-COLONY-SHIP-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-SPACE-VEHICLE-COLONY-SHIP-R006 | Section 6 | T-1006 |  |
