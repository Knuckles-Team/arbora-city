# GAME-PHYSICS-GRAVITY — Gravity simulation, velocity integration, and kinematic movement

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Physics Gravity
Depends-on: [GAME-PHYSICS-COLLISIONS](physics-collisions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Apply gravity (Priority: P1)

The system the game applies gravitational force to a physics body..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Zero gravity (Priority: P2)

The system the game sets gravity to zero for a body or area..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `body.isStatic` is true, `apply.ts` takes the early exit `return body` and goes no further (R001).
- When `body.isStatic` is true, `integrate.ts` takes the early exit `return body` and goes no further (R002).
- When `body.isStatic` is true, `drag.ts` takes the early exit `return body` and goes no further (R003).
- When `!body.isKinematic` is true, `kinematic.ts` takes the early exit `return body` and goes no further (R004).

## Requirements

- **FR-001**: Apply gravity.. Rows: `GAME-PHYSICS-GRAVITY-R001`.
- **FR-002**: Integrate velocity.. Rows: `GAME-PHYSICS-GRAVITY-R002`.
- **FR-003**: Apply drag.. Rows: `GAME-PHYSICS-GRAVITY-R003`.
- **FR-004**: Move kinematic body.. Rows: `GAME-PHYSICS-GRAVITY-R004`.
- **FR-005**: Bounce a body.. Rows: `GAME-PHYSICS-GRAVITY-R005`.
- **FR-006**: Zero gravity.. Rows: `GAME-PHYSICS-GRAVITY-R006`.
- **FR-007**: Simulate weight.. Rows: `GAME-PHYSICS-GRAVITY-R007`.
- **FR-008**: Apply force.. Rows: `GAME-PHYSICS-GRAVITY-R008`.

## Success Criteria

- **SC-001**: Apply gravity.. Rows: `GAME-PHYSICS-GRAVITY-R001`.
- **SC-002**: Integrate velocity.. Rows: `GAME-PHYSICS-GRAVITY-R002`.
- **SC-003**: Apply drag.. Rows: `GAME-PHYSICS-GRAVITY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PHYSICS-GRAVITY capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Gravity system manages gravity and velocity. The system handles gravitational force, velocity integration, kinematic movement, and drag..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PHYSICS-GRAVITY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PHYSICS-GRAVITY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PHYSICS-GRAVITY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PHYSICS-GRAVITY-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PHYSICS-GRAVITY-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-PHYSICS-GRAVITY-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-PHYSICS-GRAVITY-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-PHYSICS-GRAVITY-R008 | Section 8 | T-1008 |  |
