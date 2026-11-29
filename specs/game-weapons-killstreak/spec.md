# GAME-WEAPONS-KILLSTREAK — Killstreak counter, killstreak multiplier, and killstreak reward

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Weapon Killstreak
Depends-on: [GAME-WEAPONS](weapons/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Count consecutive kill (Priority: P1)

The system the game increments the killstreak counter..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!entry` is true, `count.ts` takes the early exit `return baseDamage` and goes no further (R001).
- When `!entry` is true, `count.ts` takes the early exit `return baseDamage` and goes no further (R002).
- When `!entry` is true, `count.ts` takes the early exit `return baseDamage` and goes no further (R003).
- A request to count consecutive kill with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Count consecutive kill.. Rows: `GAME-WEAPONS-KILLSTREAK-R001`.
- **FR-002**: Apply killstreak multiplier.. Rows: `GAME-WEAPONS-KILLSTREAK-R002`.
- **FR-003**: Grant killstreak reward.. Rows: `GAME-WEAPONS-KILLSTREAK-R003`.

## Success Criteria

- **SC-001**: Count consecutive kill.. Rows: `GAME-WEAPONS-KILLSTREAK-R001`.
- **SC-002**: Apply killstreak multiplier.. Rows: `GAME-WEAPONS-KILLSTREAK-R002`.
- **SC-003**: Grant killstreak reward.. Rows: `GAME-WEAPONS-KILLSTREAK-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-KILLSTREAK capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Killstreak system tracks consecutive kills. The system handles killstreak counter, killstreak damage multiplier, and killstreak bonus reward..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-KILLSTREAK-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-KILLSTREAK-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-KILLSTREAK-R003 | Section 3 | T-1003 |  |
