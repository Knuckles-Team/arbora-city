# GAME-PHYSICS-EXPLOSION — Explosion physics, blast radius, and explosion force

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Explosion Physics
Depends-on: [GAME-PHYSICS-COLLISIONS](physics-collisions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Calculate blast radius (Priority: P1)

The system the game calculates the blast radius of an explosion..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `distance <= 0` is true, `blast.ts` takes the early exit `return Infinity` and goes no further (R001).
- When `body.isStatic` is true, `force.ts` takes the early exit `return body` and goes no further (R002).
- A request to calculate blast radius with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to apply explosion force with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Calculate blast radius.. Rows: `GAME-PHYSICS-EXPLOSION-R001`.
- **FR-002**: Apply explosion force.. Rows: `GAME-PHYSICS-EXPLOSION-R002`.
- **FR-003**: Calculate damage.. Rows: `GAME-PHYSICS-EXPLOSION-R003`.
- **FR-004**: Propagate shockwave.. Rows: `GAME-PHYSICS-EXPLOSION-R004`.
- **FR-005**: Destroy objects in blast.. Rows: `GAME-PHYSICS-EXPLOSION-R005`.

## Success Criteria

- **SC-001**: Calculate blast radius.. Rows: `GAME-PHYSICS-EXPLOSION-R001`.
- **SC-002**: Apply explosion force.. Rows: `GAME-PHYSICS-EXPLOSION-R002`.
- **SC-003**: Calculate damage.. Rows: `GAME-PHYSICS-EXPLOSION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PHYSICS-EXPLOSION capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Explosion physics system manages explosion effects. The system handles blast radius calculation, explosion force application, shockwave propagation, and explosion damage..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PHYSICS-EXPLOSION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PHYSICS-EXPLOSION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PHYSICS-EXPLOSION-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PHYSICS-EXPLOSION-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PHYSICS-EXPLOSION-R005 | Section 5 | T-1005 |  |
