# GAME-NPC-SHOPPING — NPC shopping behavior, shop visits, and item purchases

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Shopping
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Visit a shop (Priority: P1)

The system the game has an npc visit a shop..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Random shop selection (Priority: P2)

The system the game randomly selects a shop for an npc to visit..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `wallet.balance < amount` is true, `spend.ts` takes the early exit `return false` and goes no further (R004).
- A request to visit a shop with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to browse shop items with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to buy an item with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Visit a shop.. Rows: `GAME-NPC-SHOPPING-R001`.
- **FR-002**: Browse shop items.. Rows: `GAME-NPC-SHOPPING-R002`.
- **FR-003**: Buy an item.. Rows: `GAME-NPC-SHOPPING-R003`.
- **FR-004**: Spend NPC money.. Rows: `GAME-NPC-SHOPPING-R004`.
- **FR-005**: Carry purchased items.. Rows: `GAME-NPC-SHOPPING-R005`.
- **FR-006**: Random shop selection.. Rows: `GAME-NPC-SHOPPING-R006`.

## Success Criteria

- **SC-001**: Visit a shop.. Rows: `GAME-NPC-SHOPPING-R001`.
- **SC-002**: Browse shop items.. Rows: `GAME-NPC-SHOPPING-R002`.
- **SC-003**: Buy an item.. Rows: `GAME-NPC-SHOPPING-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-SHOPPING capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: NPC shopping system manages NPC shopping behavior. The system handles shop visits, item browsing, item purchasing, money spending, and carrying items..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-SHOPPING-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-SHOPPING-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-SHOPPING-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-SHOPPING-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-SHOPPING-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-NPC-SHOPPING-R006 | Section 6 | T-1006 |  |
