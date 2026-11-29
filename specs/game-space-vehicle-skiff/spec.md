# GAME-SPACE-VEHICLE-SKIFF — Skiff spacecraft with 1-5 tons mass, Low speed, 5-20 cargo, 1-2 crew

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Skiff Class
Depends-on: [GAME-SPACE-VEHICLE-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a skiff spacecraft. (Priority: P1)

The system skiff: 1-5 tons, low speed, 5-20 cargo, 1-2 crew — personal exploration, short trips..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define skiff class., **Then** the system defines a skiff spacecraft class..
2. **Given** the system is initialized, **When** set skiff mass., **Then** the system sets mass parameters for skiff..
3. **Given** the system is initialized, **When** set skiff speed., **Then** the system sets speed parameters for skiff..
4. **Given** the system is initialized, **When** set skiff cargo., **Then** the system sets cargo capacity for skiff..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define skiff class with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set skiff mass with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set skiff speed with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to set skiff cargo with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define skiff class.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R001`.
- **FR-002**: Set skiff mass.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R002`.
- **FR-003**: Set skiff speed.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R003`.
- **FR-004**: Set skiff cargo.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R004`.
- **FR-005**: Set skiff crew.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R005`.
- **FR-006**: Set skiff fuel.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R006`.

## Success Criteria

- **SC-001**: Define skiff class.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R001`.
- **SC-002**: Set skiff mass.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R002`.
- **SC-003**: Set skiff speed.. Rows: `GAME-SPACE-VEHICLE-SKIFF-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SPACE-VEHICLE-SKIFF capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: navigation of the universe binds to its navigable and honest descent; the analogy row is `CITY-UNIVERSE-R005`.

Owned behavior: skiff: 1-5 tons, Low speed, 5-20 cargo, 1-2 crew — Personal exploration, short trips..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SPACE-VEHICLE-SKIFF-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SPACE-VEHICLE-SKIFF-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SPACE-VEHICLE-SKIFF-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SPACE-VEHICLE-SKIFF-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SPACE-VEHICLE-SKIFF-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-SPACE-VEHICLE-SKIFF-R006 | Section 6 | T-1006 |  |
