# GAME-BUILDING-COPY-PASTE — Piece and group copy, paste, and clone operations

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Copy/Paste
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player copies a piece and pastes it nearby. (Priority: P1)

The system copy-paste system duplicates pieces and groups..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** select piece., **Then** the system selects a piece for copying..
2. **Given** the system is initialized, **When** copy piece., **Then** the system copies the selected piece to clipboard..
3. **Given** the system is initialized, **When** paste piece., **Then** the system pastes the clipboard piece at a new location..
4. **Given** the system is initialized, **When** select group., **Then** the system selects multiple pieces as a group..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to select piece with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to copy piece with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to paste piece with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to select group with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Select piece.. Rows: `GAME-BUILDING-COPY-PASTE-R001`.
- **FR-002**: Copy piece.. Rows: `GAME-BUILDING-COPY-PASTE-R002`.
- **FR-003**: Paste piece.. Rows: `GAME-BUILDING-COPY-PASTE-R003`.
- **FR-004**: Select group.. Rows: `GAME-BUILDING-COPY-PASTE-R004`.
- **FR-005**: Copy group.. Rows: `GAME-BUILDING-COPY-PASTE-R005`.
- **FR-006**: Paste group.. Rows: `GAME-BUILDING-COPY-PASTE-R006`.

## Success Criteria

- **SC-001**: Select piece.. Rows: `GAME-BUILDING-COPY-PASTE-R001`.
- **SC-002**: Copy piece.. Rows: `GAME-BUILDING-COPY-PASTE-R002`.
- **SC-003**: Paste piece.. Rows: `GAME-BUILDING-COPY-PASTE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-COPY-PASTE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Copy-paste system duplicates pieces and groups..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-COPY-PASTE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-COPY-PASTE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-COPY-PASTE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-COPY-PASTE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-COPY-PASTE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-BUILDING-COPY-PASTE-R006 | Section 6 | T-1006 |  |
