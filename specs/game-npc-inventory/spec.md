# GAME-NPC-INVENTORY — NPC carried items, NPC equipment, and NPC loot drops

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Inventory
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Equip NPC items (Priority: P1)

The system the game equips items on an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!slots` is true, `equip.ts` takes the early exit `return []` and goes no further (R001).
- When `!pool` is true, `variety.ts` takes the early exit `return []` and goes no further (R005).
- A request to equip npc items with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to drop npc items with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Equip NPC items.. Rows: `GAME-NPC-INVENTORY-R001`.
- **FR-002**: Drop NPC items.. Rows: `GAME-NPC-INVENTORY-R002`.
- **FR-003**: Loot an NPC.. Rows: `GAME-NPC-INVENTORY-R003`.
- **FR-004**: Search NPC.. Rows: `GAME-NPC-INVENTORY-R004`.
- **FR-005**: NPC item variety.. Rows: `GAME-NPC-INVENTORY-R005`.

## Success Criteria

- **SC-001**: Equip NPC items.. Rows: `GAME-NPC-INVENTORY-R001`.
- **SC-002**: Drop NPC items.. Rows: `GAME-NPC-INVENTORY-R002`.
- **SC-003**: Loot an NPC.. Rows: `GAME-NPC-INVENTORY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-INVENTORY capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: NPC inventory system manages NPC carried items. The system handles NPC item lists, NPC equipment, loot drops on death, and NPC item searches..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-INVENTORY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-INVENTORY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-INVENTORY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-INVENTORY-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-INVENTORY-R005 | Section 5 | T-1005 |  |
