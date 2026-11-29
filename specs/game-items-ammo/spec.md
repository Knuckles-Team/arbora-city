# GAME-ITEMS-AMMO — Ammunition types, ammo pickup, ammo consumption, and ammo types

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Ammunition Items
Depends-on: [GAME-PLAYER-INVENTORY](player-inventory/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define an ammo type (Priority: P1)

The system the game defines an ammo type compatible with specific weapons..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!ammo` is true, `ammo.ts` takes the early exit `return false` and goes no further (R001).
- A request to define an ammo type with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to pick up ammo with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to consume ammo with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Define an ammo type.. Rows: `GAME-ITEMS-AMMO-R001`.
- **FR-002**: Pick up ammo.. Rows: `GAME-ITEMS-AMMO-R002`.
- **FR-003**: Consume ammo.. Rows: `GAME-ITEMS-AMMO-R003`.
- **FR-004**: Check ammo count.. Rows: `GAME-ITEMS-AMMO-R004`.
- **FR-005**: Show ammo on HUD.. Rows: `GAME-ITEMS-AMMO-R005`.

## Success Criteria

- **SC-001**: Define an ammo type.. Rows: `GAME-ITEMS-AMMO-R001`.
- **SC-002**: Pick up ammo.. Rows: `GAME-ITEMS-AMMO-R002`.
- **SC-003**: Consume ammo.. Rows: `GAME-ITEMS-AMMO-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ITEMS-AMMO capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Ammunition system manages all ammo types. The system handles ammo type definitions, ammo pickup, ammo consumption, and ammo types per weapon..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ITEMS-AMMO-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ITEMS-AMMO-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ITEMS-AMMO-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ITEMS-AMMO-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-ITEMS-AMMO-R005 | Section 5 | T-1005 |  |
