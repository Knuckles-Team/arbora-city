# GAME-PHYSICS-COLLISIONS — Collision detection, collision response, and collision types

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Physics Collisions
Depends-on: [GAME-SCALE-HUMAN-PLAYERS](scale-human-players/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create a collision shape (Priority: P1)

The system the game creates a collision shape (sphere, box, or capsule)..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Ignore collision pairs (Priority: P2)

The system the game ignores specified collision pairs..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `discriminant < 0` is true, `raycast.ts` takes the early exit `return -1` and goes no further (R004).
- A request to create a collision shape with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to detect collision with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to resolve collision with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Create a collision shape.. Rows: `GAME-PHYSICS-COLLISIONS-R001`.
- **FR-002**: Detect collision.. Rows: `GAME-PHYSICS-COLLISIONS-R002`.
- **FR-003**: Resolve collision.. Rows: `GAME-PHYSICS-COLLISIONS-R003`.
- **FR-004**: Raycast collision.. Rows: `GAME-PHYSICS-COLLISIONS-R004`.
- **FR-005**: Collision callback.. Rows: `GAME-PHYSICS-COLLISIONS-R005`.
- **FR-006**: Ignore collision pairs.. Rows: `GAME-PHYSICS-COLLISIONS-R006`.
- **FR-007**: Query overlapping shapes.. Rows: `GAME-PHYSICS-COLLISIONS-R007`.
- **FR-008**: Update collision transforms.. Rows: `GAME-PHYSICS-COLLISIONS-R008`.

## Success Criteria

- **SC-001**: Create a collision shape.. Rows: `GAME-PHYSICS-COLLISIONS-R001`.
- **SC-002**: Detect collision.. Rows: `GAME-PHYSICS-COLLISIONS-R002`.
- **SC-003**: Resolve collision.. Rows: `GAME-PHYSICS-COLLISIONS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PHYSICS-COLLISIONS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Collision system manages all collision detection and response. The system handles sphere, box, and capsule collision shapes, collision pairs, and collision callbacks..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PHYSICS-COLLISIONS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PHYSICS-COLLISIONS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PHYSICS-COLLISIONS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PHYSICS-COLLISIONS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PHYSICS-COLLISIONS-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-PHYSICS-COLLISIONS-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-PHYSICS-COLLISIONS-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-PHYSICS-COLLISIONS-R008 | Section 8 | T-1008 |  |
