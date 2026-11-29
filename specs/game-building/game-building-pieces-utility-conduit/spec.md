# GAME_BUILDING_PIECES_UTILITY_CONDUIT — Utility conduit pieces: power cables, pipes, and data lines

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Utility Conduits
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player connects power from a generator to a building. (Priority: P1)

The system utility conduit system connects utilities between pieces..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** place power conduit., **Then** the system places a power transmission cable..
2. **Given** the system is initialized, **When** place water pipe., **Then** the system places a water distribution pipe..
3. **Given** the system is initialized, **When** place air pipe., **Then** the system places an air distribution pipe..
4. **Given** the system is initialized, **When** place data cable., **Then** the system places a data network cable..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

## Requirements

- **FR-001**: Place power conduit.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R001`.
- **FR-002**: Place water pipe.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R002`.
- **FR-003**: Place air pipe.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R003`.
- **FR-004**: Place data cable.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R004`.
- **FR-005**: Place vent.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R005`.
- **FR-006**: Place filter.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R006`.

## Success Criteria

- **SC-001**: Place power conduit.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R001.1`.
- **SC-002**: Place water pipe.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R002.1`.
- **SC-003**: Place air pipe.. Rows: `GAME-BUILDING-PIECES-UTILITY-CONDUIT-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-PIECES-UTILITY-CONDUIT capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Utility conduit system connects utilities between pieces..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-PIECES-UTILITY-CONDUIT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-PIECES-UTILITY-CONDUIT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-PIECES-UTILITY-CONDUIT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-PIECES-UTILITY-CONDUIT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-PIECES-UTILITY-CONDUIT-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-BUILDING-PIECES-UTILITY-CONDUIT-R006 | Section 6 | T-1006 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
