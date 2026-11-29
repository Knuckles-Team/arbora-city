# GAME-MODES-BATTLE-ROYALE — Battle royale mode, shrinking zone, and last-man-standing

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Battle Royale Mode
Depends-on: [GAME-MULTIPLAYER-SESSIONS](multiplayer-sessions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start BR mode (Priority: P1)

The system the game starts a battle royale game mode..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Eliminate players (Priority: P2)

The system the game eliminates players who die..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!shrinkState.scheduled` is true, `shrink.ts` takes the early exit `return false` and goes no further (R003).
- When `!player` is true, `damage.ts` takes the early exit `return 0` and goes no further (R004).
- When `lastSurvivor !== null` is true, `eliminate.ts` takes the early exit `return null` and goes no further (R006).
- When `!countdownState.active` is true, `countdown.ts` takes the early exit `return countdownState` and goes no further (R008).

## Requirements

- **FR-001**: Start BR mode.. Rows: `GAME-MODES-BATTLE-ROYALE-R001`.
- **FR-002**: Spawn zone.. Rows: `GAME-MODES-BATTLE-ROYALE-R002`.
- **FR-003**: Shrink zone.. Rows: `GAME-MODES-BATTLE-ROYALE-R003`.
- **FR-004**: Damage outside zone.. Rows: `GAME-MODES-BATTLE-ROYALE-R004`.
- **FR-005**: Loot spawn.. Rows: `GAME-MODES-BATTLE-ROYALE-R005`.
- **FR-006**: Eliminate players.. Rows: `GAME-MODES-BATTLE-ROYALE-R006`.
- **FR-007**: End BR match.. Rows: `GAME-MODES-BATTLE-ROYALE-R007`.
- **FR-008**: Show BR countdown.. Rows: `GAME-MODES-BATTLE-ROYALE-R008`.

## Success Criteria

- **SC-001**: Start BR mode.. Rows: `GAME-MODES-BATTLE-ROYALE-R001`.
- **SC-002**: Spawn zone.. Rows: `GAME-MODES-BATTLE-ROYALE-R002`.
- **SC-003**: Shrink zone.. Rows: `GAME-MODES-BATTLE-ROYALE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-MODES-BATTLE-ROYALE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Battle royale mode implements BR gameplay. The system handles zone shrinking, loot spawning, last-man-standing rules, and match progression..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MODES-BATTLE-ROYALE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MODES-BATTLE-ROYALE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MODES-BATTLE-ROYALE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-MODES-BATTLE-ROYALE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-MODES-BATTLE-ROYALE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-MODES-BATTLE-ROYALE-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-MODES-BATTLE-ROYALE-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-MODES-BATTLE-ROYALE-R008 | Section 8 | T-1008 |  |
