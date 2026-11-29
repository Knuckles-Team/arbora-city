# GAME-WEAPONS-SMGS — Submachine gun types, SMG handling, and SMG attachments

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: SMG Weapons
Depends-on: [GAME-PLAYER-INVENTORY](player-inventory/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define an SMG type (Priority: P1)

The system the game defines an smg type with damage, fire rate, magazine capacity, and mobility bonuses..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Equip SMG sight (Priority: P2)

The system the game equips a sight attachment that improves smg aim..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to define an smg type with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to switch to smg with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to fire smg with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to reload smg with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define an SMG type.. Rows: `GAME-WEAPONS-SMGS-R001`.
- **FR-002**: Switch to SMG.. Rows: `GAME-WEAPONS-SMGS-R002`.
- **FR-003**: Fire SMG.. Rows: `GAME-WEAPONS-SMGS-R003`.
- **FR-004**: Reload SMG.. Rows: `GAME-WEAPONS-SMGS-R004`.
- **FR-005**: Equip SMG barrel.. Rows: `GAME-WEAPONS-SMGS-R005`.
- **FR-006**: Equip SMG sight.. Rows: `GAME-WEAPONS-SMGS-R006`.
- **FR-007**: Equip SMG stock.. Rows: `GAME-WEAPONS-SMGS-R007`.
- **FR-008**: Equip SMG magazine.. Rows: `GAME-WEAPONS-SMGS-R008`.

## Success Criteria

- **SC-001**: Define an SMG type.. Rows: `GAME-WEAPONS-SMGS-R001`.
- **SC-002**: Switch to SMG.. Rows: `GAME-WEAPONS-SMGS-R002`.
- **SC-003**: Fire SMG.. Rows: `GAME-WEAPONS-SMGS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-SMGS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: SMG system manages all submachine gun-type weapons. The system handles SMG damage, fire rate, magazine capacity, mobility, and attachments..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-SMGS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-SMGS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-SMGS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-SMGS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-WEAPONS-SMGS-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-WEAPONS-SMGS-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-WEAPONS-SMGS-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-WEAPONS-SMGS-R008 | Section 8 | T-1008 |  |
