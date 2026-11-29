# GAME-PHYSICS-PARTICLE — Particle physics, particle collisions, and particle behavior

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Particle Physics
Depends-on: [GAME-PHYSICS-COLLISIONS](physics-collisions/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Update particle position (Priority: P1)

The system the game updates particle position each frame..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `mass <= 0` is true, `forces.ts` takes the early exit `return particle` and goes no further (R003).
- When `particle && particle.active` is true, `lifecycle.ts` takes the early exit `return particle` and goes no further (R004).
- A request to update particle position with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to detect particle collisions with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Update particle position.. Rows: `GAME-PHYSICS-PARTICLE-R001`.
- **FR-002**: Detect particle collisions.. Rows: `GAME-PHYSICS-PARTICLE-R002`.
- **FR-003**: Apply particle forces.. Rows: `GAME-PHYSICS-PARTICLE-R003`.
- **FR-004**: Manage particle lifecycle.. Rows: `GAME-PHYSICS-PARTICLE-R004`.

## Success Criteria

- **SC-001**: Update particle position.. Rows: `GAME-PHYSICS-PARTICLE-R001`.
- **SC-002**: Detect particle collisions.. Rows: `GAME-PHYSICS-PARTICLE-R002`.
- **SC-003**: Apply particle forces.. Rows: `GAME-PHYSICS-PARTICLE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PHYSICS-PARTICLE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Particle physics system manages individual particle physics. The system handles particle movement, particle collision detection, particle interaction, and particle lifecycle..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PHYSICS-PARTICLE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PHYSICS-PARTICLE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PHYSICS-PARTICLE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PHYSICS-PARTICLE-R004 | Section 4 | T-1004 |  |
