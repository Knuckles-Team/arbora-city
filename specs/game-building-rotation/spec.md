# GAME-BUILDING-ROTATION — Piece rotation, flipping, and resizing tools

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Transform Tools
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player rotates a piece. (Priority: P1)

The system rotation system handles piece transformations..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** rotate piece 90 degrees., **Then** the system rotates a selected piece by 90 degrees..
2. **Given** the system is initialized, **When** flip piece horizontally., **Then** the system flips a piece along the horizontal axis..
3. **Given** the system is initialized, **When** flip piece vertically., **Then** the system flips a piece along the vertical axis..
4. **Given** the system is initialized, **When** resize piece., **Then** the system resizes a piece to custom dimensions..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to rotate piece 90 degrees with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to flip piece horizontally with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to flip piece vertically with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to resize piece with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Rotate piece 90 degrees.. Rows: `GAME-BUILDING-ROTATION-R001`.
- **FR-002**: Flip piece horizontally.. Rows: `GAME-BUILDING-ROTATION-R002`.
- **FR-003**: Flip piece vertically.. Rows: `GAME-BUILDING-ROTATION-R003`.
- **FR-004**: Resize piece.. Rows: `GAME-BUILDING-ROTATION-R004`.
- **FR-005**: Rotate free-form.. Rows: `GAME-BUILDING-ROTATION-R005`.

## Success Criteria

- **SC-001**: Rotate piece 90 degrees.. Rows: `GAME-BUILDING-ROTATION-R001`.
- **SC-002**: Flip piece horizontally.. Rows: `GAME-BUILDING-ROTATION-R002`.
- **SC-003**: Flip piece vertically.. Rows: `GAME-BUILDING-ROTATION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-ROTATION capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Rotation system handles piece transformations..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-ROTATION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-ROTATION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-ROTATION-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-ROTATION-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-ROTATION-R005 | Section 5 | T-1005 |  |
