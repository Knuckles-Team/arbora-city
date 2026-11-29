# GAME-CRAFTING-ENGINE — Crafting execution, craft timers, crafting stations, and batch crafting

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Crafting Engine
Depends-on: [GAME-CRAFTING-RECIPES](crafting-recipes/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start crafting (Priority: P1)

The system the game starts crafting an item when the player initiates a craft..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Consume ingredients (Priority: P2)

The system the game removes ingredients from the player's inventory on craft..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `has < required.quantity` is true, `start.ts` takes the early exit `return false` and goes no further (R001).
- When `!session` is true, `progress.ts` takes the early exit `return null` and goes no further (R002).
- When `!session` is true, `complete.ts` takes the early exit `return null` and goes no further (R003).
- When `!session` is true, `cancel.ts` takes the early exit `return false` and goes no further (R004).

## Requirements

- **FR-001**: Start crafting.. Rows: `GAME-CRAFTING-ENGINE-R001`.
- **FR-002**: Track craft progress.. Rows: `GAME-CRAFTING-ENGINE-R002`.
- **FR-003**: Complete crafting.. Rows: `GAME-CRAFTING-ENGINE-R003`.
- **FR-004**: Cancel crafting.. Rows: `GAME-CRAFTING-ENGINE-R004`.
- **FR-005**: Batch craft.. Rows: `GAME-CRAFTING-ENGINE-R005`.
- **FR-006**: Consume ingredients.. Rows: `GAME-CRAFTING-ENGINE-R006`.
- **FR-007**: Craft at station.. Rows: `GAME-CRAFTING-ENGINE-R007`.
- **FR-008**: Accelerate craft.. Rows: `GAME-CRAFTING-ENGINE-R008`.

## Success Criteria

- **SC-001**: Start crafting.. Rows: `GAME-CRAFTING-ENGINE-R001`.
- **SC-002**: Track craft progress.. Rows: `GAME-CRAFTING-ENGINE-R002`.
- **SC-003**: Complete crafting.. Rows: `GAME-CRAFTING-ENGINE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CRAFTING-ENGINE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Crafting engine executes crafting operations. The system handles craft execution, timers, station interaction, and batch crafting..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CRAFTING-ENGINE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CRAFTING-ENGINE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CRAFTING-ENGINE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CRAFTING-ENGINE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-CRAFTING-ENGINE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-CRAFTING-ENGINE-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-CRAFTING-ENGINE-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-CRAFTING-ENGINE-R008 | Section 8 | T-1008 |  |
