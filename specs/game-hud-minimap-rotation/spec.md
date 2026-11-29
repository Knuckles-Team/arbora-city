# GAME-HUD-MINIMAP-ROTATION — Minimap rotation toggle, north-up mode, and heading-based rotation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Minimap Rotation
Depends-on: [GAME-HUD-MINIMAP](hud-minimap/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Toggle north-up mode (Priority: P1)

The system the game toggles north-up map mode..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `state.northUp` is true, `northup.ts` takes the early exit `return 0` and goes no further (R001).
- When `northUp` is true, `heading.ts` takes the early exit `return entityHeading` and goes no further (R002).
- A request to toggle north-up mode with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to rotate map by heading with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Toggle north-up mode.. Rows: `GAME-HUD-MINIMAP-ROTATION-R001`.
- **FR-002**: Rotate map by heading.. Rows: `GAME-HUD-MINIMAP-ROTATION-R002`.
- **FR-003**: Animate map rotation.. Rows: `GAME-HUD-MINIMAP-ROTATION-R003`.

## Success Criteria

- **SC-001**: Toggle north-up mode.. Rows: `GAME-HUD-MINIMAP-ROTATION-R001`.
- **SC-002**: Rotate map by heading.. Rows: `GAME-HUD-MINIMAP-ROTATION-R002`.
- **SC-003**: Animate map rotation.. Rows: `GAME-HUD-MINIMAP-ROTATION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-MINIMAP-ROTATION capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Minimap rotation system manages map rotation. The system handles north-up mode toggle, heading-based rotation, and rotation animation..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-MINIMAP-ROTATION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-MINIMAP-ROTATION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-MINIMAP-ROTATION-R003 | Section 3 | T-1003 |  |
