# GAME-SPACE-VEHICLE-WARSHIP — Warship spacecraft with 50-500 tons mass, High speed, 10-50 cargo, 5-20 crew

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Warship Class
Depends-on: [GAME-SPACE-VEHICLE-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a warship spacecraft. (Priority: P1)

The system warship: 50-500 tons, high speed, 10-50 cargo, 5-20 crew — combat, fleet escort..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define warship class., **Then** the system defines a warship spacecraft class..
2. **Given** the system is initialized, **When** set warship mass., **Then** the system sets mass parameters for warship..
3. **Given** the system is initialized, **When** set warship speed., **Then** the system sets speed parameters for warship..
4. **Given** the system is initialized, **When** set warship cargo., **Then** the system sets cargo capacity for warship..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define warship class with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set warship mass with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set warship speed with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to set warship cargo with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define warship class.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R001`.
- **FR-002**: Set warship mass.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R002`.
- **FR-003**: Set warship speed.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R003`.
- **FR-004**: Set warship cargo.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R004`.
- **FR-005**: Set warship crew.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R005`.
- **FR-006**: Set warship fuel.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R006`.

## Success Criteria

- **SC-001**: Define warship class.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R001`.
- **SC-002**: Set warship mass.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R002`.
- **SC-003**: Set warship speed.. Rows: `GAME-SPACE-VEHICLE-WARSHIP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SPACE-VEHICLE-WARSHIP capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: navigation of the universe binds to its navigable and honest descent; the analogy row is `CITY-UNIVERSE-R005`.

Owned behavior: warship: 50-500 tons, High speed, 10-50 cargo, 5-20 crew — Combat, fleet escort..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SPACE-VEHICLE-WARSHIP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SPACE-VEHICLE-WARSHIP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SPACE-VEHICLE-WARSHIP-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SPACE-VEHICLE-WARSHIP-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SPACE-VEHICLE-WARSHIP-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-SPACE-VEHICLE-WARSHIP-R006 | Section 6 | T-1006 |  |
