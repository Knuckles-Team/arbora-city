# GAME-HUD-NOTIFICATION-TYPES — Notification types (info/warning/error), notification icons, and notification priority

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: HUD Notification Types
Depends-on: [GAME-HUD](hud/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Classify notification (Priority: P1)

The system the game classifies a notification as info/warning/error..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `severity >= 70` is true, `classify.ts` takes the early exit `return 'error'` and goes no further (R001).
- A request to classify notification with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set notification icon with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to order by priority with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Classify notification.. Rows: `GAME-HUD-NOTIFICATION-TYPES-R001`.
- **FR-002**: Set notification icon.. Rows: `GAME-HUD-NOTIFICATION-TYPES-R002`.
- **FR-003**: Order by priority.. Rows: `GAME-HUD-NOTIFICATION-TYPES-R003`.

## Success Criteria

- **SC-001**: Classify notification.. Rows: `GAME-HUD-NOTIFICATION-TYPES-R001`.
- **SC-002**: Set notification icon.. Rows: `GAME-HUD-NOTIFICATION-TYPES-R002`.
- **SC-003**: Order by priority.. Rows: `GAME-HUD-NOTIFICATION-TYPES-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-NOTIFICATION-TYPES capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Notification types system manages different notification categories. The system handles info/warning/error classification, type-specific icons, and notification priority ordering..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-NOTIFICATION-TYPES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-NOTIFICATION-TYPES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-NOTIFICATION-TYPES-R003 | Section 3 | T-1003 |  |
