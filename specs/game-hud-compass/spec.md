# GAME-HUD-COMPASS — Compass display, direction markers, and compass zoom

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: HUD Compass
Depends-on: [GAME-HUD-MINIMAP](hud-minimap/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Render compass (Priority: P1)

The system the game renders the compass on the hud..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!ctx` is true, `render.ts` takes the early exit `return canvas` and goes no further (R001).
- A request to render compass with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to show directions with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to update heading with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Render compass.. Rows: `GAME-HUD-COMPASS-R001`.
- **FR-002**: Show directions.. Rows: `GAME-HUD-COMPASS-R002`.
- **FR-003**: Update heading.. Rows: `GAME-HUD-COMPASS-R003`.
- **FR-004**: Show objective marker.. Rows: `GAME-HUD-COMPASS-R004`.

## Success Criteria

- **SC-001**: Render compass.. Rows: `GAME-HUD-COMPASS-R001`.
- **SC-002**: Show directions.. Rows: `GAME-HUD-COMPASS-R002`.
- **SC-003**: Update heading.. Rows: `GAME-HUD-COMPASS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-COMPASS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Compass system manages the compass display. The system handles compass rendering, direction markers, compass zoom, and compass heading..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-COMPASS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-COMPASS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-COMPASS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HUD-COMPASS-R004 | Section 4 | T-1004 |  |
