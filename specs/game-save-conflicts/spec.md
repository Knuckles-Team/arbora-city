# GAME-SAVE-CONFLICTS — Save conflict detection, conflict resolution, and conflict logging

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Save Conflicts
Depends-on: [GAME-SAVE-CLOUD-SYNC](save-cloud-sync/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect save conflict (Priority: P1)

The system the game detects a conflict between local and cloud save..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `existing` is true, `detect.ts` takes the early exit `return existing` and goes no further (R001).
- When `!conflict` is true, `resolve.ts` takes the early exit `return false` and goes no further (R002).
- A request to detect save conflict with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to resolve save conflict with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Detect save conflict.. Rows: `GAME-SAVE-CONFLICTS-R001`.
- **FR-002**: Resolve save conflict.. Rows: `GAME-SAVE-CONFLICTS-R002`.
- **FR-003**: Log save conflict.. Rows: `GAME-SAVE-CONFLICTS-R003`.

## Success Criteria

- **SC-001**: Detect save conflict.. Rows: `GAME-SAVE-CONFLICTS-R001`.
- **SC-002**: Resolve save conflict.. Rows: `GAME-SAVE-CONFLICTS-R002`.
- **SC-003**: Log save conflict.. Rows: `GAME-SAVE-CONFLICTS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SAVE-CONFLICTS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Save conflict system manages save file conflicts. The system handles conflict detection between cloud and local saves, conflict resolution prompts, and conflict logging..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SAVE-CONFLICTS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SAVE-CONFLICTS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SAVE-CONFLICTS-R003 | Section 3 | T-1003 |  |
