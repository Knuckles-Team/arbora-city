# GAME-ENVIRONMENT-TIME-SPEED — Time of day speed, day/night ratio, and accelerated time

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Environment Time Speed
Depends-on: [GAME-ENVIRONMENT-TIME](environment-time/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Set time speed (Priority: P1)

The system the game sets the time progression speed..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!state.enabled` is true, `accelerate.ts` takes the early exit `return 0` and goes no further (R003).
- A request to set time speed with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set day/night ratio with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to enable accelerated time with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Set time speed.. Rows: `GAME-ENVIRONMENT-TIME-SPEED-R001`.
- **FR-002**: Set day/night ratio.. Rows: `GAME-ENVIRONMENT-TIME-SPEED-R002`.
- **FR-003**: Enable accelerated time.. Rows: `GAME-ENVIRONMENT-TIME-SPEED-R003`.

## Success Criteria

- **SC-001**: Set time speed.. Rows: `GAME-ENVIRONMENT-TIME-SPEED-R001`.
- **SC-002**: Set day/night ratio.. Rows: `GAME-ENVIRONMENT-TIME-SPEED-R002`.
- **SC-003**: Enable accelerated time.. Rows: `GAME-ENVIRONMENT-TIME-SPEED-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ENVIRONMENT-TIME-SPEED capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Time speed system manages the in-game time progression rate. The system handles day/night cycle speed, day-to-night ratio adjustment, and accelerated time mode..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ENVIRONMENT-TIME-SPEED-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ENVIRONMENT-TIME-SPEED-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ENVIRONMENT-TIME-SPEED-R003 | Section 3 | T-1003 |  |
