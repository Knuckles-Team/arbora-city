# GAME-WEAPONS-COMBO — Combo counter, combo window, and combo bonus

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Weapon Combo
Depends-on: [GAME-WEAPONS](weapons/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start combo counter (Priority: P1)

The system the game starts a combo counter on first hit..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!entry` is true, `start.ts` takes the early exit `return false` and goes no further (R001).
- When `count === 0` is true, `extend.ts` takes the early exit `return false` and goes no further (R002).
- When `!entry` is true, `start.ts` takes the early exit `return false` and goes no further (R002).
- When `count < 2` is true, `bonus.ts` takes the early exit `return 0` and goes no further (R003).

## Requirements

- **FR-001**: Start combo counter.. Rows: `GAME-WEAPONS-COMBO-R001`.
- **FR-002**: Extend combo window.. Rows: `GAME-WEAPONS-COMBO-R002`.
- **FR-003**: Apply combo bonus.. Rows: `GAME-WEAPONS-COMBO-R003`.
- **FR-004**: Reset combo on miss.. Rows: `GAME-WEAPONS-COMBO-R004`.

## Success Criteria

- **SC-001**: Start combo counter.. Rows: `GAME-WEAPONS-COMBO-R001`.
- **SC-002**: Extend combo window.. Rows: `GAME-WEAPONS-COMBO-R002`.
- **SC-003**: Apply combo bonus.. Rows: `GAME-WEAPONS-COMBO-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-COMBO capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Combo system tracks consecutive hits within a time window. The system handles combo counter, combo window management, and combo bonus damage..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-COMBO-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-COMBO-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-COMBO-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-COMBO-R004 | Section 4 | T-1004 |  |
