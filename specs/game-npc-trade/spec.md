# GAME-NPC-TRADE — NPC trading system, trade menu, trade items, and trade pricing

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Trade
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Open trade menu (Priority: P1)

The system the game opens the trade menu with an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to open trade menu with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to select trade items with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to calculate trade price with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to complete trade with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Open trade menu.. Rows: `GAME-NPC-TRADE-R001`.
- **FR-002**: Select trade items.. Rows: `GAME-NPC-TRADE-R002`.
- **FR-003**: Calculate trade price.. Rows: `GAME-NPC-TRADE-R003`.
- **FR-004**: Complete trade.. Rows: `GAME-NPC-TRADE-R004`.
- **FR-005**: Cancel trade.. Rows: `GAME-NPC-TRADE-R005`.

## Success Criteria

- **SC-001**: Open trade menu.. Rows: `GAME-NPC-TRADE-R001`.
- **SC-002**: Select trade items.. Rows: `GAME-NPC-TRADE-R002`.
- **SC-003**: Calculate trade price.. Rows: `GAME-NPC-TRADE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-TRADE capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: NPC trade system manages trading with NPCs. The system handles trade menu display, trade item selection, trade pricing, and trade completion..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-TRADE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-TRADE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-TRADE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-TRADE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-TRADE-R005 | Section 5 | T-1005 |  |
