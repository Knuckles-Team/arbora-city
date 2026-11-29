# GAME-ITEMS-CONSUMABLES — Consumable types, consumable effects, and temporary buffs

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Consumable Items
Depends-on: [GAME-PLAYER-INVENTORY](player-inventory/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a consumable (Priority: P1)

The system the game defines a consumable with effects and duration..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `existing.effectId !== newEffectId` is true, `use.ts` takes the early exit `return null` and goes no further (R002).
- A request to define a consumable with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to use a consumable with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to track buff duration with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Define a consumable.. Rows: `GAME-ITEMS-CONSUMABLES-R001`.
- **FR-002**: Use a consumable.. Rows: `GAME-ITEMS-CONSUMABLES-R002`.
- **FR-003**: Track buff duration.. Rows: `GAME-ITEMS-CONSUMABLES-R003`.
- **FR-004**: End a buff.. Rows: `GAME-ITEMS-CONSUMABLES-R004`.
- **FR-005**: Stack consumables.. Rows: `GAME-ITEMS-CONSUMABLES-R005`.

## Success Criteria

- **SC-001**: Define a consumable.. Rows: `GAME-ITEMS-CONSUMABLES-R001`.
- **SC-002**: Use a consumable.. Rows: `GAME-ITEMS-CONSUMABLES-R002`.
- **SC-003**: Track buff duration.. Rows: `GAME-ITEMS-CONSUMABLES-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ITEMS-CONSUMABLES capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Consumable system manages all consumable items. The system handles consumable definitions, effect application, buff timers, and consumable inventory..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ITEMS-CONSUMABLES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ITEMS-CONSUMABLES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ITEMS-CONSUMABLES-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ITEMS-CONSUMABLES-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-ITEMS-CONSUMABLES-R005 | Section 5 | T-1005 |  |
