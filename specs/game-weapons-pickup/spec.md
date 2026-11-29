# GAME-WEAPONS-PICKUP — Weapon pickup interaction, pickup proximity, and pickup animation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Weapon Pickup
Depends-on: [GAME-WEAPONS](weapons/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect weapon proximity (Priority: P1)

The system the game detects when the player is near a weapon on the ground..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to detect weapon proximity with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to show pickup prompt with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to transfer weapon to inventory with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to play pickup animation with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Detect weapon proximity.. Rows: `GAME-WEAPONS-PICKUP-R001`.
- **FR-002**: Show pickup prompt.. Rows: `GAME-WEAPONS-PICKUP-R002`.
- **FR-003**: Transfer weapon to inventory.. Rows: `GAME-WEAPONS-PICKUP-R003`.
- **FR-004**: Play pickup animation.. Rows: `GAME-WEAPONS-PICKUP-R004`.

## Success Criteria

- **SC-001**: Detect weapon proximity.. Rows: `GAME-WEAPONS-PICKUP-R001`.
- **SC-002**: Show pickup prompt.. Rows: `GAME-WEAPONS-PICKUP-R002`.
- **SC-003**: Transfer weapon to inventory.. Rows: `GAME-WEAPONS-PICKUP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-PICKUP capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Weapon pickup system manages picking up weapons. The system handles proximity detection, pickup interaction prompt, inventory transfer, and pickup animation..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-PICKUP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-PICKUP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-PICKUP-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-PICKUP-R004 | Section 4 | T-1004 |  |
