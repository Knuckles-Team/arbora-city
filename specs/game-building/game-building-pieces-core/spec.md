# GAME_BUILDING_PIECES_CORE — Modular piece definitions, connection types, and piece registry

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Piece Registry
Depends-on: None.
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a new modular piece type. (Priority: P1)

The system piece registry defines all modular piece types and their properties..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define piece type., **Then** the system defines a modular piece with geometry and connection points..
2. **Given** the system is initialized, **When** register connection points., **Then** the system registers all snap points on a piece..
3. **Given** the system is initialized, **When** set piece dimensions., **Then** the system sets bounding box dimensions for a piece..
4. **Given** the system is initialized, **When** mark structural support., **Then** the system marks whether a piece provides structural support..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

## Requirements

- **FR-001**: Define piece type.. Rows: `GAME-BUILDING-PIECES-CORE-R001`.
- **FR-002**: Register connection points.. Rows: `GAME-BUILDING-PIECES-CORE-R002`.
- **FR-003**: Set piece dimensions.. Rows: `GAME-BUILDING-PIECES-CORE-R003`.
- **FR-004**: Mark structural support.. Rows: `GAME-BUILDING-PIECES-CORE-R004`.
- **FR-005**: Set utility port.. Rows: `GAME-BUILDING-PIECES-CORE-R005`.
- **FR-006**: Set weatherproof flag.. Rows: `GAME-BUILDING-PIECES-CORE-R006`.

## Success Criteria

- **SC-001**: Define piece type.. Rows: `GAME-BUILDING-PIECES-CORE-R001.1`.
- **SC-002**: Register connection points.. Rows: `GAME-BUILDING-PIECES-CORE-R002.1`.
- **SC-003**: Set piece dimensions.. Rows: `GAME-BUILDING-PIECES-CORE-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-PIECES-CORE capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Piece registry defines all modular piece types and their properties..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-PIECES-CORE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-PIECES-CORE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-PIECES-CORE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-PIECES-CORE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-PIECES-CORE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-BUILDING-PIECES-CORE-R006 | Section 6 | T-1006 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
