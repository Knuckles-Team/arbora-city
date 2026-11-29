# GAME-PHYSICS-WATER — Water buoyancy, water drag, and water wave simulation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Water Physics
Depends-on: [GAME-PHYSICS-GRAVITY](physics-gravity/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Apply buoyancy (Priority: P1)

The system the game applies buoyancy force to an object in water..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `body.isStatic` is true, `buoyancy.ts` takes the early exit `return body` and goes no further (R001).
- When `body.isStatic` is true, `drag.ts` takes the early exit `return body` and goes no further (R002).
- When `body.isStatic` is true, `float.ts` takes the early exit `return false` and goes no further (R005).
- A request to apply buoyancy with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Apply buoyancy.. Rows: `GAME-PHYSICS-WATER-R001`.
- **FR-002**: Apply water drag.. Rows: `GAME-PHYSICS-WATER-R002`.
- **FR-003**: Simulate waves.. Rows: `GAME-PHYSICS-WATER-R003`.
- **FR-004**: Detect water surface.. Rows: `GAME-PHYSICS-WATER-R004`.
- **FR-005**: Float objects.. Rows: `GAME-PHYSICS-WATER-R005`.

## Success Criteria

- **SC-001**: Apply buoyancy.. Rows: `GAME-PHYSICS-WATER-R001`.
- **SC-002**: Apply water drag.. Rows: `GAME-PHYSICS-WATER-R002`.
- **SC-003**: Simulate waves.. Rows: `GAME-PHYSICS-WATER-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PHYSICS-WATER capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Water physics system manages water interaction. The system handles buoyancy force, water drag, water wave simulation, and water surface detection..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PHYSICS-WATER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PHYSICS-WATER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PHYSICS-WATER-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PHYSICS-WATER-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PHYSICS-WATER-R005 | Section 5 | T-1005 |  |
