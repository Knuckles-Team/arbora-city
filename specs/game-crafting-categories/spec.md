# GAME-CRAFTING-CATEGORIES — Recipe categories, category organization, and category filtering

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Crafting Categories
Depends-on: [GAME-CRAFTING-ENGINE](crafting-engine/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define recipe category (Priority: P1)

The system the game defines a recipe category..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `existing` is true, `define.ts` takes the early exit `return existing` and goes no further (R001).
- When `categoryIds.length === 0` is true, `filter.ts` takes the early exit `return recipes` and goes no further (R003).
- A request to define recipe category with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to assign recipe to category with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Define recipe category.. Rows: `GAME-CRAFTING-CATEGORIES-R001`.
- **FR-002**: Assign recipe to category.. Rows: `GAME-CRAFTING-CATEGORIES-R002`.
- **FR-003**: Filter by category.. Rows: `GAME-CRAFTING-CATEGORIES-R003`.
- **FR-004**: Display category list.. Rows: `GAME-CRAFTING-CATEGORIES-R004`.

## Success Criteria

- **SC-001**: Define recipe category.. Rows: `GAME-CRAFTING-CATEGORIES-R001`.
- **SC-002**: Assign recipe to category.. Rows: `GAME-CRAFTING-CATEGORIES-R002`.
- **SC-003**: Filter by category.. Rows: `GAME-CRAFTING-CATEGORIES-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CRAFTING-CATEGORIES capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Crafting categories system organizes recipes. The system handles category definitions, category assignment, category filtering, and category display..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CRAFTING-CATEGORIES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CRAFTING-CATEGORIES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CRAFTING-CATEGORIES-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CRAFTING-CATEGORIES-R004 | Section 4 | T-1004 |  |
