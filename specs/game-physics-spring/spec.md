# GAME-PHYSICS-SPRING — Spring physics, spring stiffness, and spring damping

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Physics Spring
Depends-on: [GAME-PHYSICS-GRAVITY](physics-gravity/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create a spring (Priority: P1)

The system the game creates a spring between two points..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `stiffness < 0` is true, `stiffness.ts` takes the early exit `return { ...spring, stiffness: 0 }` and goes no further (R002).
- When `damping < 0` is true, `damping.ts` takes the early exit `return { ...spring, damping: 0 }` and goes no further (R003).
- A request to create a spring with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set spring stiffness with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Create a spring.. Rows: `GAME-PHYSICS-SPRING-R001`.
- **FR-002**: Set spring stiffness.. Rows: `GAME-PHYSICS-SPRING-R002`.
- **FR-003**: Set spring damping.. Rows: `GAME-PHYSICS-SPRING-R003`.
- **FR-004**: Calculate spring force.. Rows: `GAME-PHYSICS-SPRING-R004`.

## Success Criteria

- **SC-001**: Create a spring.. Rows: `GAME-PHYSICS-SPRING-R001`.
- **SC-002**: Set spring stiffness.. Rows: `GAME-PHYSICS-SPRING-R002`.
- **SC-003**: Set spring damping.. Rows: `GAME-PHYSICS-SPRING-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PHYSICS-SPRING capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Spring physics system manages spring-based physics. The system handles spring stiffness, spring damping, spring length, and spring force calculation..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PHYSICS-SPRING-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PHYSICS-SPRING-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PHYSICS-SPRING-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PHYSICS-SPRING-R004 | Section 4 | T-1004 |  |
