# GAME-WEAPONS-MAGAZINE — Magazine management, ammo types per weapon, and magazine tracking

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Weapon Magazine
Depends-on: [GAME-WEAPONS-DAMAGE](weapons-damage/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define magazine capacity (Priority: P1)

The system the game defines magazine capacity for a weapon..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!mag` is true, `track.ts` takes the early exit `return 0` and goes no further (R002).
- A request to define magazine capacity with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to track magazine ammo with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to show magazine on hud with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Define magazine capacity.. Rows: `GAME-WEAPONS-MAGAZINE-R001`.
- **FR-002**: Track magazine ammo.. Rows: `GAME-WEAPONS-MAGAZINE-R002`.
- **FR-003**: Show magazine on HUD.. Rows: `GAME-WEAPONS-MAGAZINE-R003`.
- **FR-004**: Swap magazines.. Rows: `GAME-WEAPONS-MAGAZINE-R004`.

## Success Criteria

- **SC-001**: Define magazine capacity.. Rows: `GAME-WEAPONS-MAGAZINE-R001`.
- **SC-002**: Track magazine ammo.. Rows: `GAME-WEAPONS-MAGAZINE-R002`.
- **SC-003**: Show magazine on HUD.. Rows: `GAME-WEAPONS-MAGAZINE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-MAGAZINE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Magazine system manages weapon magazines. The system handles magazine capacity, ammo type per weapon, magazine tracking, and partial magazine info..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-MAGAZINE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-MAGAZINE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-MAGAZINE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-MAGAZINE-R004 | Section 4 | T-1004 |  |
