# GAME-ITEMS-COOLDOWN — Item use cooldown, cooldown display, and cooldown interruption

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Item Cooldown
Depends-on: [GAME-ITEMS](items/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Set item cooldown (Priority: P1)

The system the game sets a cooldown period for an item..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `seconds < 60` is true, `display.ts` takes the early exit `return `${Math.ceil(seconds)}s`` and goes no further (R002).
- A request to set item cooldown with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to display cooldown timer with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to interrupt cooldown on damage with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Set item cooldown.. Rows: `GAME-ITEMS-COOLDOWN-R001`.
- **FR-002**: Display cooldown timer.. Rows: `GAME-ITEMS-COOLDOWN-R002`.
- **FR-003**: Interrupt cooldown on damage.. Rows: `GAME-ITEMS-COOLDOWN-R003`.

## Success Criteria

- **SC-001**: Set item cooldown.. Rows: `GAME-ITEMS-COOLDOWN-R001`.
- **SC-002**: Display cooldown timer.. Rows: `GAME-ITEMS-COOLDOWN-R002`.
- **SC-003**: Interrupt cooldown on damage.. Rows: `GAME-ITEMS-COOLDOWN-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ITEMS-COOLDOWN capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Cooldown system manages item use cooldowns. The system handles cooldown period definition, cooldown timer display, and cooldown interruption on damage..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ITEMS-COOLDOWN-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ITEMS-COOLDOWN-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ITEMS-COOLDOWN-R003 | Section 3 | T-1003 |  |
