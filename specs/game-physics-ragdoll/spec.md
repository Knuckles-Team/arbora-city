# GAME-PHYSICS-RAGDOLL — Ragdoll system, joint limits, and ragdoll activation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Physics Ragdoll
Depends-on: [GAME-PHYSICS-COLLISIONS](physics-collisions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Activate ragdoll (Priority: P1)

The system the game activates ragdoll physics on a character..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `currentAngle < minAngle` is true, `joint.ts` takes the early exit `return minAngle` and goes no further (R002).
- A request to activate ragdoll with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set joint limits with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to apply ragdoll forces with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Activate ragdoll.. Rows: `GAME-PHYSICS-RAGDOLL-R001`.
- **FR-002**: Set joint limits.. Rows: `GAME-PHYSICS-RAGDOLL-R002`.
- **FR-003**: Apply ragdoll forces.. Rows: `GAME-PHYSICS-RAGDOLL-R003`.
- **FR-004**: Stabilize ragdoll.. Rows: `GAME-PHYSICS-RAGDOLL-R004`.
- **FR-005**: Deactivate ragdoll.. Rows: `GAME-PHYSICS-RAGDOLL-R005`.

## Success Criteria

- **SC-001**: Activate ragdoll.. Rows: `GAME-PHYSICS-RAGDOLL-R001`.
- **SC-002**: Set joint limits.. Rows: `GAME-PHYSICS-RAGDOLL-R002`.
- **SC-003**: Apply ragdoll forces.. Rows: `GAME-PHYSICS-RAGDOLL-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PHYSICS-RAGDOLL capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Ragdoll system manages character ragdoll physics on death. The system handles ragdoll activation, joint limits, ragdoll movement, and ragdoll stabilization..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PHYSICS-RAGDOLL-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PHYSICS-RAGDOLL-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PHYSICS-RAGDOLL-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PHYSICS-RAGDOLL-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PHYSICS-RAGDOLL-R005 | Section 5 | T-1005 |  |
