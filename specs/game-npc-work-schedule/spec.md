# GAME-NPC-SCHEDULE — NPC work schedules, shift system, and daily routines

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Schedule
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define an NPC schedule (Priority: P1)

The system the game defines an npc schedule with time blocks and locations..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Randomize schedule (Priority: P2)

The system the game randomizes an npc schedule for variety..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `entry.timeRange.startHour > currentHour` is true, `time.ts` takes the early exit `return entry.timeRange.startHour` and goes no further (R004).
- A request to define an npc schedule with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to assign work location with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to navigate to schedule with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Define an NPC schedule.. Rows: `GAME-NPC-SCHEDULE-R001`.
- **FR-002**: Assign work location.. Rows: `GAME-NPC-SCHEDULE-R002`.
- **FR-003**: Navigate to schedule.. Rows: `GAME-NPC-SCHEDULE-R003`.
- **FR-004**: Follow schedule time.. Rows: `GAME-NPC-SCHEDULE-R004`.
- **FR-005**: Skip broken schedule.. Rows: `GAME-NPC-SCHEDULE-R005`.
- **FR-006**: Randomize schedule.. Rows: `GAME-NPC-SCHEDULE-R006`.

## Success Criteria

- **SC-001**: Define an NPC schedule.. Rows: `GAME-NPC-SCHEDULE-R001`.
- **SC-002**: Assign work location.. Rows: `GAME-NPC-SCHEDULE-R002`.
- **SC-003**: Navigate to schedule.. Rows: `GAME-NPC-SCHEDULE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-SCHEDULE capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: NPC schedule system manages daily routines for NPCs. The system handles work schedules, shift assignments, daily routines, and schedule changes..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-SCHEDULE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-SCHEDULE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-SCHEDULE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-SCHEDULE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-SCHEDULE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-NPC-SCHEDULE-R006 | Section 6 | T-1006 |  |
