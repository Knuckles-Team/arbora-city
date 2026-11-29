# GAME-TUTORIAL-CORE — Tutorial system, tutorial steps, and tutorial progression

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Tutorial System
Depends-on: [GAME-MCP-WORLD](mcp-world/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start the tutorial (Priority: P1)

The system the game starts the tutorial on first session or via menu..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Track tutorial progress (Priority: P2)

The system the game tracks which tutorial step the player is on..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!step` is true, `show.ts` takes the early exit `return null` and goes no further (R002).
- When `state.steps[i].id === stepId` is true, `track.ts` takes the early exit `return true` and goes no further (R006).
- When `stepIndex > state.currentIndex` is true, `repeat.ts` takes the early exit `return null` and goes no further (R007).
- When `!trigger` is true, `action.ts` takes the early exit `return false` and goes no further (R008).

## Requirements

- **FR-001**: Start the tutorial.. Rows: `GAME-TUTORIAL-CORE-R001`.
- **FR-002**: Show tutorial step.. Rows: `GAME-TUTORIAL-CORE-R002`.
- **FR-003**: Advance tutorial step.. Rows: `GAME-TUTORIAL-CORE-R003`.
- **FR-004**: Skip tutorial.. Rows: `GAME-TUTORIAL-CORE-R004`.
- **FR-005**: Complete tutorial.. Rows: `GAME-TUTORIAL-CORE-R005`.
- **FR-006**: Track tutorial progress.. Rows: `GAME-TUTORIAL-CORE-R006`.
- **FR-007**: Repeat a tutorial step.. Rows: `GAME-TUTORIAL-CORE-R007`.
- **FR-008**: Trigger tutorial by action.. Rows: `GAME-TUTORIAL-CORE-R008`.

## Success Criteria

- **SC-001**: Start the tutorial.. Rows: `GAME-TUTORIAL-CORE-R001`.
- **SC-002**: Show tutorial step.. Rows: `GAME-TUTORIAL-CORE-R002`.
- **SC-003**: Advance tutorial step.. Rows: `GAME-TUTORIAL-CORE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-TUTORIAL-CORE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Tutorial system manages onboarding. The system handles tutorial steps, step progression, tutorial skip, and tutorial completion tracking..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-TUTORIAL-CORE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-TUTORIAL-CORE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-TUTORIAL-CORE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-TUTORIAL-CORE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-TUTORIAL-CORE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-TUTORIAL-CORE-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-TUTORIAL-CORE-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-TUTORIAL-CORE-R008 | Section 8 | T-1008 |  |
