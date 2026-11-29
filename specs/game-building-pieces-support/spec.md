# GAME-BUILDING-PIECES-SUPPORT — Support pieces: pillars, beams, stilts, and thrusters

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Support Pieces
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player places a pillar support. (Priority: P1)

The system support system defines load-bearing pieces..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** place pillar., **Then** the system places a vertical pillar support..
2. **Given** the system is initialized, **When** place beam., **Then** the system places a horizontal support beam..
3. **Given** the system is initialized, **When** place stilt., **Then** the system places an elevated support stilt..
4. **Given** the system is initialized, **When** place brace., **Then** the system places a diagonal structural brace..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to place pillar with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to place beam with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to place stilt with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to place brace with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Place pillar.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R001`.
- **FR-002**: Place beam.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R002`.
- **FR-003**: Place stilt.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R003`.
- **FR-004**: Place brace.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R004`.
- **FR-005**: Place foundation.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R005`.
- **FR-006**: Place thruster.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R006`.
- **FR-007**: Place anchor.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R007`.

## Success Criteria

- **SC-001**: Place pillar.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R001`.
- **SC-002**: Place beam.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R002`.
- **SC-003**: Place stilt.. Rows: `GAME-BUILDING-PIECES-SUPPORT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-PIECES-SUPPORT capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Support system defines load-bearing pieces..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-PIECES-SUPPORT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-PIECES-SUPPORT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-PIECES-SUPPORT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-PIECES-SUPPORT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-PIECES-SUPPORT-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-BUILDING-PIECES-SUPPORT-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-BUILDING-PIECES-SUPPORT-R007 | Section 7 | T-1007 |  |
