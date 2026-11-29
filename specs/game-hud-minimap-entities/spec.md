# GAME-HUD-MINIMAP-ENTITIES — Entity icons on minimap, entity type icons, and minimap zoom levels

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Minimap Entities
Depends-on: [GAME-HUD-MINIMAP](hud-minimap/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Show player on minimap (Priority: P1)

The system the game shows the player icon on the minimap..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to show player on minimap with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to show npcs on minimap with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to show vehicles on minimap with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to filter minimap entities with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Show player on minimap.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R001`.
- **FR-002**: Show NPCs on minimap.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R002`.
- **FR-003**: Show vehicles on minimap.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R003`.
- **FR-004**: Filter minimap entities.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R004`.
- **FR-005**: Change minimap zoom.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R005`.

## Success Criteria

- **SC-001**: Show player on minimap.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R001`.
- **SC-002**: Show NPCs on minimap.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R002`.
- **SC-003**: Show vehicles on minimap.. Rows: `GAME-HUD-MINIMAP-ENTITIES-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-MINIMAP-ENTITIES capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Minimap entity system manages entity icons. The system handles entity type icons, minimap zoom levels, and minimap filtering..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-MINIMAP-ENTITIES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-MINIMAP-ENTITIES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-MINIMAP-ENTITIES-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HUD-MINIMAP-ENTITIES-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-HUD-MINIMAP-ENTITIES-R005 | Section 5 | T-1005 |  |
