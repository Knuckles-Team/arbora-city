# GAME-HUD-MINIMAP — Minimap rendering, minimap icons, and minimap zoom

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: HUD Minimap
Depends-on: [GAME-MCP-WORLD](mcp-world/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Render minimap (Priority: P1)

The system the game renders the minimap on the hud..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Draw minimap icons (Priority: P2)

The system the game draws entity icons on the minimap based on entity type..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!ctx` is true, `render.ts` takes the early exit `return canvas` and goes no further (R001).
- When `state.northUp` is true, `rotate.ts` takes the early exit `return 0` and goes no further (R005).
- A request to render minimap with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to draw player icon with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Render minimap.. Rows: `GAME-HUD-MINIMAP-R001`.
- **FR-002**: Draw player icon.. Rows: `GAME-HUD-MINIMAP-R002`.
- **FR-003**: Draw NPC icons.. Rows: `GAME-HUD-MINIMAP-R003`.
- **FR-004**: Zoom minimap.. Rows: `GAME-HUD-MINIMAP-R004`.
- **FR-005**: Rotate minimap.. Rows: `GAME-HUD-MINIMAP-R005`.
- **FR-006**: Draw minimap icons.. Rows: `GAME-HUD-MINIMAP-R006`.

## Success Criteria

- **SC-001**: Render minimap.. Rows: `GAME-HUD-MINIMAP-R001`.
- **SC-002**: Draw player icon.. Rows: `GAME-HUD-MINIMAP-R002`.
- **SC-003**: Draw NPC icons.. Rows: `GAME-HUD-MINIMAP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-MINIMAP capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: HUD minimap system manages the minimap display. The system handles minimap rendering, entity icons, minimap zoom, minimap rotation, and minimap boundaries..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-MINIMAP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-MINIMAP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-MINIMAP-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HUD-MINIMAP-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-HUD-MINIMAP-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-HUD-MINIMAP-R006 | Section 6 | T-1006 |  |
