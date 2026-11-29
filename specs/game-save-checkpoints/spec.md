# GAME-SAVE-CHECKPOINTS — Checkpoint system, checkpoint creation, checkpoint loading, and checkpoint markers

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Save Checkpoints
Depends-on: [GAME-SAVE-LOAD](save-load/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create a checkpoint (Priority: P1)

The system the game creates a checkpoint at the current location..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!marker` is true, `marker.ts` takes the early exit `return null` and goes no further (R003).
- A request to create a checkpoint with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to load a checkpoint with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to show checkpoint marker with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Create a checkpoint.. Rows: `GAME-SAVE-CHECKPOINTS-R001`.
- **FR-002**: Load a checkpoint.. Rows: `GAME-SAVE-CHECKPOINTS-R002`.
- **FR-003**: Show checkpoint marker.. Rows: `GAME-SAVE-CHECKPOINTS-R003`.
- **FR-004**: Auto-checkpoint.. Rows: `GAME-SAVE-CHECKPOINTS-R004`.

## Success Criteria

- **SC-001**: Create a checkpoint.. Rows: `GAME-SAVE-CHECKPOINTS-R001`.
- **SC-002**: Load a checkpoint.. Rows: `GAME-SAVE-CHECKPOINTS-R002`.
- **SC-003**: Show checkpoint marker.. Rows: `GAME-SAVE-CHECKPOINTS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SAVE-CHECKPOINTS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Checkpoint system manages game checkpoints. The system handles checkpoint creation, checkpoint loading, checkpoint markers on map, and auto-checkpoints..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SAVE-CHECKPOINTS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SAVE-CHECKPOINTS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SAVE-CHECKPOINTS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SAVE-CHECKPOINTS-R004 | Section 4 | T-1004 |  |
