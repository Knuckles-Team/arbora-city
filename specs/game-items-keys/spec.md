# GAME-ITEMS-KEYS — Key types, key pickup, door unlocking, and key durability

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Key Items
Depends-on: [GAME-PLAYER-INVENTORY](player-inventory/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a key (Priority: P1)

The system the game defines a key that opens specific doors..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Display key on HUD (Priority: P2)

The system the game shows the key icon on the hud..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `item.definitionId === keyDefinitionId && item.quantity > 0` is true, `pickup.ts` takes the early exit `return true` and goes no further (R002).
- When `keyDef.isMasterKey` is true, `check.ts` takes the early exit `return true` and goes no further (R005).
- A request to define a key with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to pick up a key with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Define a key.. Rows: `GAME-ITEMS-KEYS-R001`.
- **FR-002**: Pick up a key.. Rows: `GAME-ITEMS-KEYS-R002`.
- **FR-003**: Use a key.. Rows: `GAME-ITEMS-KEYS-R003`.
- **FR-004**: Unlock a door.. Rows: `GAME-ITEMS-KEYS-R004`.
- **FR-005**: Check key compatibility.. Rows: `GAME-ITEMS-KEYS-R005`.
- **FR-006**: Display key on HUD.. Rows: `GAME-ITEMS-KEYS-R006`.

## Success Criteria

- **SC-001**: Define a key.. Rows: `GAME-ITEMS-KEYS-R001`.
- **SC-002**: Pick up a key.. Rows: `GAME-ITEMS-KEYS-R002`.
- **SC-003**: Use a key.. Rows: `GAME-ITEMS-KEYS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ITEMS-KEYS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Key system manages all keys in the game. The system handles key types, key pickup, door unlocking, and key usage..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ITEMS-KEYS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ITEMS-KEYS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ITEMS-KEYS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ITEMS-KEYS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-ITEMS-KEYS-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-ITEMS-KEYS-R006 | Section 6 | T-1006 |  |
