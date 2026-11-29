# GAME-ITEMS-DESTROY — Item destruction, item destroy confirmation, and item destroy effects

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Item Destroy
Depends-on: [GAME-ITEMS](items/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Destroy item (Priority: P1)

The system the game destroys an item..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!effect.playing` is true, `effect.ts` takes the early exit `return effect` and goes no further (R003).
- A request to destroy item with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to confirm item destroy with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to play destroy effect with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Destroy item.. Rows: `GAME-ITEMS-DESTROY-R001`.
- **FR-002**: Confirm item destroy.. Rows: `GAME-ITEMS-DESTROY-R002`.
- **FR-003**: Play destroy effect.. Rows: `GAME-ITEMS-DESTROY-R003`.

## Success Criteria

- **SC-001**: Destroy item.. Rows: `GAME-ITEMS-DESTROY-R001`.
- **SC-002**: Confirm item destroy.. Rows: `GAME-ITEMS-DESTROY-R002`.
- **SC-003**: Play destroy effect.. Rows: `GAME-ITEMS-DESTROY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ITEMS-DESTROY capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Item destruction system manages destroying items. The system handles item destruction logic, destruction confirmation prompt, and destruction visual effects..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ITEMS-DESTROY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ITEMS-DESTROY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ITEMS-DESTROY-R003 | Section 3 | T-1003 |  |
