# GAME-SPACE-VEHICLE-CRUSHER — Crusher spacecraft with 100-1000 tons mass, Low speed, 200-2000 cargo, 5-20 crew

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Crusher Class
Depends-on: [GAME-SPACE-VEHICLE-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a crusher spacecraft. (Priority: P1)

The system crusher: 100-1000 tons, low speed, 200-2000 cargo, 5-20 crew — mining operations, heavy haul..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define crusher class., **Then** the system defines a crusher spacecraft class..
2. **Given** the system is initialized, **When** set crusher mass., **Then** the system sets mass parameters for crusher..
3. **Given** the system is initialized, **When** set crusher speed., **Then** the system sets speed parameters for crusher..
4. **Given** the system is initialized, **When** set crusher cargo., **Then** the system sets cargo capacity for crusher..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define crusher class with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set crusher mass with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set crusher speed with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to set crusher cargo with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define crusher class.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R001`.
- **FR-002**: Set crusher mass.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R002`.
- **FR-003**: Set crusher speed.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R003`.
- **FR-004**: Set crusher cargo.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R004`.
- **FR-005**: Set crusher crew.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R005`.
- **FR-006**: Set crusher fuel.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R006`.

## Success Criteria

- **SC-001**: Define crusher class.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R001`.
- **SC-002**: Set crusher mass.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R002`.
- **SC-003**: Set crusher speed.. Rows: `GAME-SPACE-VEHICLE-CRUSHER-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SPACE-VEHICLE-CRUSHER capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: navigation of the universe binds to its navigable and honest descent; the analogy row is `CITY-UNIVERSE-R005`.

Owned behavior: crusher: 100-1000 tons, Low speed, 200-2000 cargo, 5-20 crew — Mining operations, heavy haul..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SPACE-VEHICLE-CRUSHER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SPACE-VEHICLE-CRUSHER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SPACE-VEHICLE-CRUSHER-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SPACE-VEHICLE-CRUSHER-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SPACE-VEHICLE-CRUSHER-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-SPACE-VEHICLE-CRUSHER-R006 | Section 6 | T-1006 |  |
