# GAME-WEAPONS-TURRETS — Turret types, turret deployment, and turret controls

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Turret Weapons
Depends-on: [GAME-WEAPONS-DAMAGE](weapons-damage/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Deploy a turret (Priority: P1)

The system the game deploys a turret from the player's inventory..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `turret.ammoInMagazine <= 0` is true, `deploy.ts` takes the early exit `return false` and goes no further (R001).
- When `turret.ammoInMagazine <= 0` is true, `deploy.ts` takes the early exit `return false` and goes no further (R002).
- When `turret.ammoInMagazine <= 0` is true, `deploy.ts` takes the early exit `return false` and goes no further (R003).
- When `!fired` is true, `fire.ts` takes the early exit `return []` and goes no further (R003).

## Requirements

- **FR-001**: Deploy a turret.. Rows: `GAME-WEAPONS-TURRETS-R001`.
- **FR-002**: Aim a turret.. Rows: `GAME-WEAPONS-TURRETS-R002`.
- **FR-003**: Fire a turret.. Rows: `GAME-WEAPONS-TURRETS-R003`.
- **FR-004**: Pick up a turret.. Rows: `GAME-WEAPONS-TURRETS-R004`.
- **FR-005**: Remove a turret.. Rows: `GAME-WEAPONS-TURRETS-R005`.

## Success Criteria

- **SC-001**: Deploy a turret.. Rows: `GAME-WEAPONS-TURRETS-R001`.
- **SC-002**: Aim a turret.. Rows: `GAME-WEAPONS-TURRETS-R002`.
- **SC-003**: Fire a turret.. Rows: `GAME-WEAPONS-TURRETS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-TURRETS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Turret system manages turret-type weapons. The system handles turret types, turret deployment, turret rotation, and turret fire..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-TURRETS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-TURRETS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-TURRETS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-TURRETS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-WEAPONS-TURRETS-R005 | Section 5 | T-1005 |  |
