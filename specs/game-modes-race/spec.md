# GAME-MODES-RACE — Race mode, checkpoints, and lap timing

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Race Mode
Depends-on: [GAME-MULTIPLAYER-SESSIONS](multiplayer-sessions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start race mode (Priority: P1)

The system the game starts a race game mode..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — End race (Priority: P2)

The system the game ends the race when all players finish or timer expires..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!active` is true, `checkpoints.ts` takes the early exit `return false` and goes no further (R002).
- When `!record` is true, `lap.ts` takes the early exit `return 0` and goes no further (R003).
- When `lapCompletions[i].playerId === playerId` is true, `lap-complete.ts` takes the early exit `return lapCompletions[i]` and goes no further (R004).
- When `b.laps !== a.laps` is true, `position.ts` takes the early exit `return b.laps - a.laps` and goes no further (R005).

## Requirements

- **FR-001**: Start race mode.. Rows: `GAME-MODES-RACE-R001`.
- **FR-002**: Define checkpoints.. Rows: `GAME-MODES-RACE-R002`.
- **FR-003**: Track lap times.. Rows: `GAME-MODES-RACE-R003`.
- **FR-004**: Complete a lap.. Rows: `GAME-MODES-RACE-R004`.
- **FR-005**: Show race position.. Rows: `GAME-MODES-RACE-R005`.
- **FR-006**: End race.. Rows: `GAME-MODES-RACE-R006`.

## Success Criteria

- **SC-001**: Start race mode.. Rows: `GAME-MODES-RACE-R001`.
- **SC-002**: Define checkpoints.. Rows: `GAME-MODES-RACE-R002`.
- **SC-003**: Track lap times.. Rows: `GAME-MODES-RACE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-MODES-RACE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Race mode implements racing gameplay. The system handles checkpoints, lap timing, vehicle restrictions, and race results..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MODES-RACE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MODES-RACE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MODES-RACE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-MODES-RACE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-MODES-RACE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-MODES-RACE-R006 | Section 6 | T-1006 |  |
