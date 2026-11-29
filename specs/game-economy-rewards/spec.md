# GAME-ECONOMY-REWARDS — Reward system, mission rewards, activity rewards, and reward tables

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Economy Rewards
Depends-on: [GAME-ECONOMY-CURRENCY](economy-currency/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a reward table (Priority: P1)

The system the game defines a reward table with items and probabilities..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Display reward summary (Priority: P2)

The system the game shows all rewards from a mission or activity..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!table` is true, `roll.ts` takes the early exit `return 0` and goes no further (R002).
- When `state.xpForNextLevel <= 0` is true, `xp.ts` takes the early exit `return 100` and goes no further (R005).
- A request to define a reward table with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to roll a reward with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Define a reward table.. Rows: `GAME-ECONOMY-REWARDS-R001`.
- **FR-002**: Roll a reward.. Rows: `GAME-ECONOMY-REWARDS-R002`.
- **FR-003**: Grant currency reward.. Rows: `GAME-ECONOMY-REWARDS-R003`.
- **FR-004**: Grant item reward.. Rows: `GAME-ECONOMY-REWARDS-R004`.
- **FR-005**: Grant XP reward.. Rows: `GAME-ECONOMY-REWARDS-R005`.
- **FR-006**: Display reward summary.. Rows: `GAME-ECONOMY-REWARDS-R006`.
- **FR-007**: Apply daily bonus.. Rows: `GAME-ECONOMY-REWARDS-R007`.
- **FR-008**: Claim a reward.. Rows: `GAME-ECONOMY-REWARDS-R008`.

## Success Criteria

- **SC-001**: Define a reward table.. Rows: `GAME-ECONOMY-REWARDS-R001`.
- **SC-002**: Roll a reward.. Rows: `GAME-ECONOMY-REWARDS-R002`.
- **SC-003**: Grant currency reward.. Rows: `GAME-ECONOMY-REWARDS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ECONOMY-REWARDS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Reward system manages all in-game rewards. The system handles reward calculation, reward distribution, reward tables, and random reward selection..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ECONOMY-REWARDS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ECONOMY-REWARDS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ECONOMY-REWARDS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ECONOMY-REWARDS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-ECONOMY-REWARDS-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-ECONOMY-REWARDS-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-ECONOMY-REWARDS-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-ECONOMY-REWARDS-R008 | Section 8 | T-1008 |  |
