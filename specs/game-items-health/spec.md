# GAME-ITEMS-HEALTH — Health packs, healing effects, and health regeneration

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Health Items
Depends-on: [GAME-ITEMS-AMMO](items-ammo/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a health item (Priority: P1)

The system the game defines a health item with healing amount and type..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `pct > 60` is true, `hud.ts` takes the early exit `return '🟢'` and goes no further (R004).
- A request to define a health item with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to use health item with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to regenerate health with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Define a health item.. Rows: `GAME-ITEMS-HEALTH-R001`.
- **FR-002**: Use health item.. Rows: `GAME-ITEMS-HEALTH-R002`.
- **FR-003**: Regenerate health.. Rows: `GAME-ITEMS-HEALTH-R003`.
- **FR-004**: Show health on HUD.. Rows: `GAME-ITEMS-HEALTH-R004`.
- **FR-005**: Block health above max.. Rows: `GAME-ITEMS-HEALTH-R005`.

## Success Criteria

- **SC-001**: Define a health item.. Rows: `GAME-ITEMS-HEALTH-R001`.
- **SC-002**: Use health item.. Rows: `GAME-ITEMS-HEALTH-R002`.
- **SC-003**: Regenerate health.. Rows: `GAME-ITEMS-HEALTH-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ITEMS-HEALTH capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Health system manages all health-related items. The system handles health pack types, healing amounts, health regeneration, and health display..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ITEMS-HEALTH-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ITEMS-HEALTH-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ITEMS-HEALTH-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ITEMS-HEALTH-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-ITEMS-HEALTH-R005 | Section 5 | T-1005 |  |
