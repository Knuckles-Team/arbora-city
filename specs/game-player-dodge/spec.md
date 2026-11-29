# GAME-PLAYER-DODGE — Dodge roll input, dodge roll animation, and dodge roll cooldown

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Player Dodge
Depends-on: [GAME-MECHANICS](mechanics/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect dodge input (Priority: P1)

The system the game detects a dodge roll input from the player..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `inputKey !== DODGE_INPUT_KEY` is true, `dodge.ts` takes the early exit `return false` and goes no further (R001).
- When `inputKey !== DODGE_INPUT_KEY` is true, `dodge.ts` takes the early exit `return false` and goes no further (R002).
- When `inputKey !== DODGE_INPUT_KEY` is true, `dodge.ts` takes the early exit `return false` and goes no further (R003).
- When `inputKey !== DODGE_INPUT_KEY` is true, `dodge.ts` takes the early exit `return false` and goes no further (R004).

## Requirements

- **FR-001**: Detect dodge input.. Rows: `GAME-PLAYER-DODGE-R001`.
- **FR-002**: Play dodge animation.. Rows: `GAME-PLAYER-DODGE-R002`.
- **FR-003**: Grant dodge invincibility.. Rows: `GAME-PLAYER-DODGE-R003`.
- **FR-004**: Apply dodge cooldown.. Rows: `GAME-PLAYER-DODGE-R004`.

## Success Criteria

- **SC-001**: Detect dodge input.. Rows: `GAME-PLAYER-DODGE-R001`.
- **SC-002**: Play dodge animation.. Rows: `GAME-PLAYER-DODGE-R002`.
- **SC-003**: Grant dodge invincibility.. Rows: `GAME-PLAYER-DODGE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PLAYER-DODGE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Dodge system manages dodge roll behavior. The system handles dodge roll input detection, dodge roll animation, dodge roll invincibility frames, and dodge roll cooldown..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PLAYER-DODGE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PLAYER-DODGE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PLAYER-DODGE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PLAYER-DODGE-R004 | Section 4 | T-1004 |  |
