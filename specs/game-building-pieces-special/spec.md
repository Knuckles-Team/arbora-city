# GAME-BUILDING-PIECES-SPECIAL — Special pieces: hanger bays, landing pads, and docking ports

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Special Pieces
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player places a landing pad. (Priority: P1)

The system special pieces enable aviation and space operations..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** place landing pad., **Then** the system places an 8m diameter aircraft landing pad..
2. **Given** the system is initialized, **When** place hanger bay., **Then** the system places a vehicle hanger bay..
3. **Given** the system is initialized, **When** place docking port., **Then** the system places a spacecraft docking port..
4. **Given** the system is initialized, **When** place airlock., **Then** the system places a double-door sealed airlock..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to place landing pad with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to place hanger bay with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to place docking port with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to place airlock with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Place landing pad.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R001`.
- **FR-002**: Place hanger bay.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R002`.
- **FR-003**: Place docking port.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R003`.
- **FR-004**: Place airlock.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R004`.
- **FR-005**: Place space port.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R005`.

## Success Criteria

- **SC-001**: Place landing pad.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R001`.
- **SC-002**: Place hanger bay.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R002`.
- **SC-003**: Place docking port.. Rows: `GAME-BUILDING-PIECES-SPECIAL-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-PIECES-SPECIAL capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Special pieces enable aviation and space operations..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-PIECES-SPECIAL-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-PIECES-SPECIAL-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-PIECES-SPECIAL-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-PIECES-SPECIAL-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-PIECES-SPECIAL-R005 | Section 5 | T-1005 |  |
