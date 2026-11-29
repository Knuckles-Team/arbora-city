# GAME-CRAFTING-EFFECTS — Crafted item effects, effect duration, and effect stacking

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Crafting Effects
Depends-on: [GAME-CRAFTING-ENGINE](crafting-engine/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define item effect (Priority: P1)

The system the game defines an effect applied by a crafted item..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `existing` is true, `define.ts` takes the early exit `return existing` and goes no further (R001).
- When `duration < 0` is true, `duration.ts` takes the early exit `return false` and goes no further (R002).
- When `!map` is true, `stack.ts` takes the early exit `return 0` and goes no further (R003).
- When `!definition` is true, `apply.ts` takes the early exit `return false` and goes no further (R004).

## Requirements

- **FR-001**: Define item effect.. Rows: `GAME-CRAFTING-EFFECTS-R001`.
- **FR-002**: Set effect duration.. Rows: `GAME-CRAFTING-EFFECTS-R002`.
- **FR-003**: Check effect stacking.. Rows: `GAME-CRAFTING-EFFECTS-R003`.
- **FR-004**: Apply effect to player.. Rows: `GAME-CRAFTING-EFFECTS-R004`.

## Success Criteria

- **SC-001**: Define item effect.. Rows: `GAME-CRAFTING-EFFECTS-R001`.
- **SC-002**: Set effect duration.. Rows: `GAME-CRAFTING-EFFECTS-R002`.
- **SC-003**: Check effect stacking.. Rows: `GAME-CRAFTING-EFFECTS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CRAFTING-EFFECTS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Crafting effects system manages item effects from crafting. The system handles effect definition, effect duration management, effect stacking rules, and effect application..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CRAFTING-EFFECTS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CRAFTING-EFFECTS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CRAFTING-EFFECTS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CRAFTING-EFFECTS-R004 | Section 4 | T-1004 |  |
