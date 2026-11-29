# GAME-HUD-DAMAGE-INDICATOR — Damage flash, directional damage indicator, and health bar update

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: HUD Damage
Depends-on: [GAME-HUD](hud/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Show damage flash (Priority: P1)

The system the game flashes the screen red on taking damage..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!state.flashActive` is true, `flash.ts` takes the early exit `return state` and goes no further (R001).
- When `!state.direction` is true, `direction.ts` takes the early exit `return 0` and goes no further (R002).
- When `state.maximum <= 0` is true, `health.ts` takes the early exit `return 0` and goes no further (R003).
- When `!state.pulseActive` is true, `pulse.ts` takes the early exit `return state` and goes no further (R004).

## Requirements

- **FR-001**: Show damage flash.. Rows: `GAME-HUD-DAMAGE-INDICATOR-R001`.
- **FR-002**: Show direction indicator.. Rows: `GAME-HUD-DAMAGE-INDICATOR-R002`.
- **FR-003**: Update health bar.. Rows: `GAME-HUD-DAMAGE-INDICATOR-R003`.
- **FR-004**: Screen pulse on hit.. Rows: `GAME-HUD-DAMAGE-INDICATOR-R004`.

## Success Criteria

- **SC-001**: Show damage flash.. Rows: `GAME-HUD-DAMAGE-INDICATOR-R001`.
- **SC-002**: Show direction indicator.. Rows: `GAME-HUD-DAMAGE-INDICATOR-R002`.
- **SC-003**: Update health bar.. Rows: `GAME-HUD-DAMAGE-INDICATOR-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-DAMAGE-INDICATOR capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Damage indicator system manages damage feedback on the HUD. The system handles damage flash overlay, directional damage arrows, health bar update on damage, and screen pulse effects..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-DAMAGE-INDICATOR-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-DAMAGE-INDICATOR-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-DAMAGE-INDICATOR-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HUD-DAMAGE-INDICATOR-R004 | Section 4 | T-1004 |  |
