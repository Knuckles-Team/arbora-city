# GAME_SPACE_VEHICLE_COURIER — Courier spacecraft with 5-20 tons mass, Medium speed, 20-50 cargo, 2-4 crew

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Courier Class
Depends-on: [GAME-SPACE-VEHICLE-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a courier spacecraft. (Priority: P1)

The system courier: 5-20 tons, medium speed, 20-50 cargo, 2-4 crew — small cargo, trade runs..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define courier class., **Then** the system defines a courier spacecraft class..
2. **Given** the system is initialized, **When** set courier mass., **Then** the system sets mass parameters for courier..
3. **Given** the system is initialized, **When** set courier speed., **Then** the system sets speed parameters for courier..
4. **Given** the system is initialized, **When** set courier cargo., **Then** the system sets cargo capacity for courier..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

## Requirements

- **FR-001**: Define courier class.. Rows: `GAME-SPACE-VEHICLE-COURIER-R001`.
- **FR-002**: Set courier mass.. Rows: `GAME-SPACE-VEHICLE-COURIER-R002`.
- **FR-003**: Set courier speed.. Rows: `GAME-SPACE-VEHICLE-COURIER-R003`.
- **FR-004**: Set courier cargo.. Rows: `GAME-SPACE-VEHICLE-COURIER-R004`.
- **FR-005**: Set courier crew.. Rows: `GAME-SPACE-VEHICLE-COURIER-R005`.
- **FR-006**: Set courier fuel.. Rows: `GAME-SPACE-VEHICLE-COURIER-R006`.

## Success Criteria

- **SC-001**: Define courier class.. Rows: `GAME-SPACE-VEHICLE-COURIER-R001.1`.
- **SC-002**: Set courier mass.. Rows: `GAME-SPACE-VEHICLE-COURIER-R002.1`.
- **SC-003**: Set courier speed.. Rows: `GAME-SPACE-VEHICLE-COURIER-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SPACE-VEHICLE-COURIER capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: courier: 5-20 tons, Medium speed, 20-50 cargo, 2-4 crew — Small cargo, trade runs..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SPACE-VEHICLE-COURIER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SPACE-VEHICLE-COURIER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SPACE-VEHICLE-COURIER-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SPACE-VEHICLE-COURIER-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SPACE-VEHICLE-COURIER-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-SPACE-VEHICLE-COURIER-R006 | Section 6 | T-1006 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
