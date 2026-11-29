# GAME-CRAFTING-RECIPES — Recipe definitions, ingredient lists, and recipe lookup

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Crafting Recipes
Depends-on: GAME-PLAYER-INVENTORY(player-inventory/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a recipe (Priority: P1)

The system the game defines a recipe with ingredients, output, and craft time..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — List player recipes (Priority: P2)

The system the game lists all recipes unlocked by a player..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

## Requirements

- **FR-001**: Define a recipe.. Rows: `GAME-CRAFTING-RECIPES-R001`.
- **FR-002**: Check recipe ingredients.. Rows: `GAME-CRAFTING-RECIPES-R002`.
- **FR-003**: Query recipe output.. Rows: `GAME-CRAFTING-RECIPES-R003`.
- **FR-004**: Unlock a recipe.. Rows: `GAME-CRAFTING-RECIPES-R004`.
- **FR-005**: Search recipes.. Rows: `GAME-CRAFTING-RECIPES-R005`.
- **FR-006**: List player recipes.. Rows: `GAME-CRAFTING-RECIPES-R006`.
- **FR-007**: Filter recipes by output.. Rows: `GAME-CRAFTING-RECIPES-R007`.
- **FR-008**: Recipe ingredient list.. Rows: `GAME-CRAFTING-RECIPES-R008`.

## Success Criteria

- **SC-001**: Define a recipe.. Rows: `GAME-CRAFTING-RECIPES-R001.1`.
- **SC-002**: Check recipe ingredients.. Rows: `GAME-CRAFTING-RECIPES-R002.1`.
- **SC-003**: Query recipe output.. Rows: `GAME-CRAFTING-RECIPES-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CRAFTING-RECIPES capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Recipe system defines all crafting recipes. The system handles recipe definitions, ingredient lists, output items, and recipe discovery..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CRAFTING-RECIPES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CRAFTING-RECIPES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CRAFTING-RECIPES-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CRAFTING-RECIPES-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-CRAFTING-RECIPES-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-CRAFTING-RECIPES-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-CRAFTING-RECIPES-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-CRAFTING-RECIPES-R008 | Section 8 | T-1008 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
