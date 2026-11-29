# GAME-GAMEMODE-TIMER — Match timer, timer display, and time-based match events

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Game Timer
Depends-on: [GAME-MECHANICS](mechanics/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start match timer (Priority: P1)

The system the game starts the match timer at match start..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `timer.running` is true, `start.ts` takes the early exit `return Date.now() - timer.startTime` and goes no further (R001).
- When `elapsedMs >= matchDurationMs` is true, `end.ts` takes the early exit `return endMatchOnTimer()` and goes no further (R004).
- A request to start match timer with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to update timer display with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Start match timer.. Rows: `GAME-GAMEMODE-TIMER-R001`.
- **FR-002**: Update timer display.. Rows: `GAME-GAMEMODE-TIMER-R002`.
- **FR-003**: Trigger time event.. Rows: `GAME-GAMEMODE-TIMER-R003`.
- **FR-004**: End match on timer.. Rows: `GAME-GAMEMODE-TIMER-R004`.

## Success Criteria

- **SC-001**: Start match timer.. Rows: `GAME-GAMEMODE-TIMER-R001`.
- **SC-002**: Update timer display.. Rows: `GAME-GAMEMODE-TIMER-R002`.
- **SC-003**: Trigger time event.. Rows: `GAME-GAMEMODE-TIMER-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-GAMEMODE-TIMER capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Match timer system manages game timing. The system handles match timer start, timer display on HUD, timer countdown events, and time-based match results..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-GAMEMODE-TIMER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-GAMEMODE-TIMER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-GAMEMODE-TIMER-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-GAMEMODE-TIMER-R004 | Section 4 | T-1004 |  |
