# GAME-CITY-WATER-SYSTEM — Water bodies, river flow, and water-based activities

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: City Water Bodies
Depends-on: [GAME-CITY-TILEMAP](city-tilemap/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Generate a river (Priority: P1)

The system the game generates a river across the tile map..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `dx * dx + dy * dy <= lake.radius * lake.radius` is true, `water.ts` takes the early exit `return true` and goes no further (R001).
- When `dx * dx + dy * dy <= lake.radius * lake.radius` is true, `water.ts` takes the early exit `return true` and goes no further (R002).
- When `dx * dx + dy * dy <= lake.radius * lake.radius` is true, `water.ts` takes the early exit `return true` and goes no further (R003).
- When `dx * dx + dy * dy <= lake.radius * lake.radius` is true, `water.ts` takes the early exit `return true` and goes no further (R004).

## Requirements

- **FR-001**: Generate a river.. Rows: `GAME-CITY-WATER-SYSTEM-R001`.
- **FR-002**: Place a lake.. Rows: `GAME-CITY-WATER-SYSTEM-R002`.
- **FR-003**: Simulate water flow.. Rows: `GAME-CITY-WATER-SYSTEM-R003`.
- **FR-004**: Allow boat navigation.. Rows: `GAME-CITY-WATER-SYSTEM-R004`.
- **FR-005**: Render water.. Rows: `GAME-CITY-WATER-SYSTEM-R005`.

## Success Criteria

- **SC-001**: Generate a river.. Rows: `GAME-CITY-WATER-SYSTEM-R001`.
- **SC-002**: Place a lake.. Rows: `GAME-CITY-WATER-SYSTEM-R002`.
- **SC-003**: Simulate water flow.. Rows: `GAME-CITY-WATER-SYSTEM-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CITY-WATER-SYSTEM capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Water system manages water bodies in the city. The system handles river generation, lake placement, water flow, and water-based vehicle navigation..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CITY-WATER-SYSTEM-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CITY-WATER-SYSTEM-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CITY-WATER-SYSTEM-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CITY-WATER-SYSTEM-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-CITY-WATER-SYSTEM-R005 | Section 5 | T-1005 |  |
