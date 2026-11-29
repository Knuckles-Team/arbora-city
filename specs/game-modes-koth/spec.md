# GAME-MODES-KING-OF-HILL — King of the hill mode, hill capture, and hold timer

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: King of the Hill Mode
Depends-on: [GAME-MULTIPLAYER-SESSIONS](multiplayer-sessions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start KOTH mode (Priority: P1)

The system the game starts a king of the hill game mode..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Switch hills (Priority: P2)

The system the game moves the active hill after capture..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!activeHill` is true, `hill.ts` takes the early exit `return false` and goes no further (R002).
- When `captureState.captured` is true, `capture.ts` takes the early exit `return false` and goes no further (R003).
- When `state.scoreRed > state.scoreBlue` is true, `score.ts` takes the early exit `return 'red'` and goes no further (R005).
- A request to start koth mode with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Start KOTH mode.. Rows: `GAME-MODES-KING-OF-HILL-R001`.
- **FR-002**: Define a hill.. Rows: `GAME-MODES-KING-OF-HILL-R002`.
- **FR-003**: Capture a hill.. Rows: `GAME-MODES-KING-OF-HILL-R003`.
- **FR-004**: Hold a hill.. Rows: `GAME-MODES-KING-OF-HILL-R004`.
- **FR-005**: Score for holding.. Rows: `GAME-MODES-KING-OF-HILL-R005`.
- **FR-006**: Switch hills.. Rows: `GAME-MODES-KING-OF-HILL-R006`.
- **FR-007**: End KOTH match.. Rows: `GAME-MODES-KING-OF-HILL-R007`.

## Success Criteria

- **SC-001**: Start KOTH mode.. Rows: `GAME-MODES-KING-OF-HILL-R001`.
- **SC-002**: Define a hill.. Rows: `GAME-MODES-KING-OF-HILL-R002`.
- **SC-003**: Capture a hill.. Rows: `GAME-MODES-KING-OF-HILL-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-MODES-KING-OF-HILL capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: King of the hill mode implements KOTH gameplay. The system handles hill spawn, capture progress, hold timer, scoring, and multiple hills..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MODES-KING-OF-HILL-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MODES-KING-OF-HILL-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MODES-KING-OF-HILL-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-MODES-KING-OF-HILL-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-MODES-KING-OF-HILL-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-MODES-KING-OF-HILL-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-MODES-KING-OF-HILL-R007 | Section 7 | T-1007 |  |
