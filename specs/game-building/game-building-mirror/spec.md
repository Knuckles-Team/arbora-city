# GAME_BUILDING_MIRROR — Piece mirroring and reflection tools

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Mirror Tools
Depends-on: [GAME-BUILDING-ROTATION]
References: none.

## User Scenarios & Testing

### User Story 1 — a player mirrors a piece horizontally. (Priority: P1)

The system mirror system reflects pieces across axes..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** mirror horizontally., **Then** the system mirrors a piece across the vertical axis..
2. **Given** the system is initialized, **When** mirror vertically., **Then** the system mirrors a piece across the horizontal axis..
3. **Given** the system is initialized, **When** mirror selection., **Then** the system mirrors a selection of pieces..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

## Requirements

- **FR-001**: Mirror horizontally.. Rows: `GAME-BUILDING-MIRROR-R001`.
- **FR-002**: Mirror vertically.. Rows: `GAME-BUILDING-MIRROR-R002`.
- **FR-003**: Mirror selection.. Rows: `GAME-BUILDING-MIRROR-R003`.

## Success Criteria

- **SC-001**: Mirror horizontally.. Rows: `GAME-BUILDING-MIRROR-R001.1`.
- **SC-002**: Mirror vertically.. Rows: `GAME-BUILDING-MIRROR-R002.1`.
- **SC-003**: Mirror selection.. Rows: `GAME-BUILDING-MIRROR-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-MIRROR capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Mirror system reflects pieces across axes..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-MIRROR-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-MIRROR-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-MIRROR-R003 | Section 3 | T-1003 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
