# GAME-MODES-FFA — Free-for-all mode, scoring, and elimination rules

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Free-For-All Mode
Depends-on: [GAME-MULTIPLAYER-SESSIONS](multiplayer-sessions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start FFA mode (Priority: P1)

The system the game starts a free-for-all game mode..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Respawn a player (Priority: P2)

The system the game respawns an eliminated player after a delay..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `settings.maxPlayers < 2` is true, `start.ts` takes the early exit `throw new Error('FFA requires at least 2 players')` and goes no further (R001).
- When `!killer` is true, `kills.ts` takes the early exit `return` and goes no further (R002).
- When `!player` is true, `deaths.ts` takes the early exit `return` and goes no further (R003).
- When `!player` is true, `spawn.ts` takes the early exit `return null` and goes no further (R004).

## Requirements

- **FR-001**: Start FFA mode.. Rows: `GAME-MODES-FFA-R001`.
- **FR-002**: Track FFA kills.. Rows: `GAME-MODES-FFA-R002`.
- **FR-003**: Track FFA deaths.. Rows: `GAME-MODES-FFA-R003`.
- **FR-004**: Spawn a player.. Rows: `GAME-MODES-FFA-R004`.
- **FR-005**: Eliminate a player.. Rows: `GAME-MODES-FFA-R005`.
- **FR-006**: Respawn a player.. Rows: `GAME-MODES-FFA-R006`.
- **FR-007**: End FFA match.. Rows: `GAME-MODES-FFA-R007`.
- **FR-008**: Show FFA scoreboard.. Rows: `GAME-MODES-FFA-R008`.

## Success Criteria

- **SC-001**: Start FFA mode.. Rows: `GAME-MODES-FFA-R001`.
- **SC-002**: Track FFA kills.. Rows: `GAME-MODES-FFA-R002`.
- **SC-003**: Track FFA deaths.. Rows: `GAME-MODES-FFA-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-MODES-FFA capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Free-for-all mode implements FFA gameplay. The system handles player vs player scoring, elimination rules, respawn mechanics, and final standings..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MODES-FFA-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MODES-FFA-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MODES-FFA-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-MODES-FFA-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-MODES-FFA-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-MODES-FFA-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-MODES-FFA-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-MODES-FFA-R008 | Section 8 | T-1008 |  |
