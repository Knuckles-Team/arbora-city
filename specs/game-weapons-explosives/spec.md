# GAME-WEAPONS-EXPLOSIVES — Grenades, rocket launchers, and explosive weapon types

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Explosive Weapons
Depends-on: [GAME-PLAYER-INVENTORY](player-inventory/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Throw a hand grenade (Priority: P1)

The system the game throws a hand grenade with a fuse timer..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Destroy destructible objects (Priority: P2)

The system the game destroys destructible objects within blast radius..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!props` is true, `hand.ts` takes the early exit `return null` and goes no further (R001).
- When `!props` is true, `hand.ts` takes the early exit `return null` and goes no further (R002).
- When `!props` is true, `rocket.ts` takes the early exit `return null` and goes no further (R003).
- When `distance > blastRadius` is true, `explode.ts` takes the early exit `return 0` and goes no further (R004).

## Requirements

- **FR-001**: Throw a hand grenade.. Rows: `GAME-WEAPONS-EXPLOSIVES-R001`.
- **FR-002**: Throw a frag grenade.. Rows: `GAME-WEAPONS-EXPLOSIVES-R002`.
- **FR-003**: Fire a rocket.. Rows: `GAME-WEAPONS-EXPLOSIVES-R003`.
- **FR-004**: Detonate an explosion.. Rows: `GAME-WEAPONS-EXPLOSIVES-R004`.
- **FR-005**: Calculate blast damage.. Rows: `GAME-WEAPONS-EXPLOSIVES-R005`.
- **FR-006**: Destroy destructible objects.. Rows: `GAME-WEAPONS-EXPLOSIVES-R006`.
- **FR-007**: Smoke grenade effect.. Rows: `GAME-WEAPONS-EXPLOSIVES-R007`.
- **FR-008**: Molotov cocktail effect.. Rows: `GAME-WEAPONS-EXPLOSIVES-R008`.

## Success Criteria

- **SC-001**: Throw a hand grenade.. Rows: `GAME-WEAPONS-EXPLOSIVES-R001`.
- **SC-002**: Throw a frag grenade.. Rows: `GAME-WEAPONS-EXPLOSIVES-R002`.
- **SC-003**: Fire a rocket.. Rows: `GAME-WEAPONS-EXPLOSIVES-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-EXPLOSIVES capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Explosive system manages grenades, rocket launchers, and other explosive weapons. The system handles throwing, detonation, blast radius, and damage falloff..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-EXPLOSIVES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-EXPLOSIVES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-EXPLOSIVES-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-EXPLOSIVES-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-WEAPONS-EXPLOSIVES-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-WEAPONS-EXPLOSIVES-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-WEAPONS-EXPLOSIVES-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-WEAPONS-EXPLOSIVES-R008 | Section 8 | T-1008 |  |
