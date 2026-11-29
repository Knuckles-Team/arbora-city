# GAME-MODES-DEFENSE — Defense mode, wave defense, base defense, and objective defense

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Defense Mode
Depends-on: [GAME-MULTIPLAYER-SESSIONS](multiplayer-sessions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start defense mode (Priority: P1)

The system the game starts a defense game mode..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — End defense mode (Priority: P2)

The system the game ends defense when the base is destroyed or timer expires..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!turret` is true, `turret.ts` takes the early exit `return { destroyed: false }` and goes no further (R004).
- A request to start defense mode with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to define base with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to spawn enemy wave with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Start defense mode.. Rows: `GAME-MODES-DEFENSE-R001`.
- **FR-002**: Define base.. Rows: `GAME-MODES-DEFENSE-R002`.
- **FR-003**: Spawn enemy wave.. Rows: `GAME-MODES-DEFENSE-R003`.
- **FR-004**: Deploy turrets.. Rows: `GAME-MODES-DEFENSE-R004`.
- **FR-005**: Track base health.. Rows: `GAME-MODES-DEFENSE-R005`.
- **FR-006**: End defense mode.. Rows: `GAME-MODES-DEFENSE-R006`.

## Success Criteria

- **SC-001**: Start defense mode.. Rows: `GAME-MODES-DEFENSE-R001`.
- **SC-002**: Define base.. Rows: `GAME-MODES-DEFENSE-R002`.
- **SC-003**: Spawn enemy wave.. Rows: `GAME-MODES-DEFENSE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-MODES-DEFENSE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Defense mode implements base defense gameplay. The system handles wave-based enemy attacks, base defense, turret deployment, and defense scoring..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MODES-DEFENSE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MODES-DEFENSE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MODES-DEFENSE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-MODES-DEFENSE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-MODES-DEFENSE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-MODES-DEFENSE-R006 | Section 6 | T-1006 |  |
