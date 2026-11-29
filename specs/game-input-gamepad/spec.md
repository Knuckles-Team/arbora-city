# GAME-INPUT-GAMEPAD — Gamepad support, vibration feedback, and controller configuration

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Gamepad System
Depends-on: [GAME-INPUT](input/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect a connected gamepad (Priority: P1)

The system the game detects a connected gamepad device..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Configure gamepad bindings (Priority: P2)

The system the game allows the player to reconfigure gamepad bindings..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!gamepads` is true, `detect.ts` takes the early exit `return []` and goes no further (R001).
- When `length === 0` is true, `analog.ts` takes the early exit `return { dx: 0, dy: 0 }` and goes no further (R003).
- When `!gamepad.vibrationActuator` is true, `vibrate.ts` takes the early exit `return false` and goes no further (R005).
- A request to detect a connected gamepad with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Detect a connected gamepad.. Rows: `GAME-INPUT-GAMEPAD-R001`.
- **FR-002**: Map gamepad buttons to actions.. Rows: `GAME-INPUT-GAMEPAD-R002`.
- **FR-003**: Read analog sticks.. Rows: `GAME-INPUT-GAMEPAD-R003`.
- **FR-004**: Read triggers.. Rows: `GAME-INPUT-GAMEPAD-R004`.
- **FR-005**: Trigger vibration.. Rows: `GAME-INPUT-GAMEPAD-R005`.
- **FR-006**: Configure gamepad bindings.. Rows: `GAME-INPUT-GAMEPAD-R006`.
- **FR-007**: Gamepad connection events.. Rows: `GAME-INPUT-GAMEPAD-R007`.
- **FR-008**: Disable gamepad input.. Rows: `GAME-INPUT-GAMEPAD-R008`.

## Success Criteria

- **SC-001**: Detect a connected gamepad.. Rows: `GAME-INPUT-GAMEPAD-R001`.
- **SC-002**: Map gamepad buttons to actions.. Rows: `GAME-INPUT-GAMEPAD-R002`.
- **SC-003**: Read analog sticks.. Rows: `GAME-INPUT-GAMEPAD-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-INPUT-GAMEPAD capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Gamepad support extends input handling to game controllers. The system handles gamepad connection, button mapping, analog input, and vibration feedback..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-INPUT-GAMEPAD-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-INPUT-GAMEPAD-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-INPUT-GAMEPAD-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-INPUT-GAMEPAD-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-INPUT-GAMEPAD-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-INPUT-GAMEPAD-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-INPUT-GAMEPAD-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-INPUT-GAMEPAD-R008 | Section 8 | T-1008 |  |
