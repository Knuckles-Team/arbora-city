# GAME-HAZARDS-WATER — Drowning mechanics, water damage, and water zones

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Water Hazard
Depends-on: [GAME-PHYSICS-GRAVITY](physics-gravity/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define water zone (Priority: P1)

The system the game defines a water zone with depth and type..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Render water surface (Priority: P2)

The system the game renders water surface visuals..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!state` is true, `water.ts` takes the early exit `return` and goes no further (R001).
- When `!state` is true, `water.ts` takes the early exit `return` and goes no further (R002).
- When `!state` is true, `water.ts` takes the early exit `return` and goes no further (R003).
- When `!state` is true, `water.ts` takes the early exit `return` and goes no further (R004).

## Requirements

- **FR-001**: Define water zone.. Rows: `GAME-HAZARDS-WATER-R001`.
- **FR-002**: Track drowning.. Rows: `GAME-HAZARDS-WATER-R002`.
- **FR-003**: Apply drowning damage.. Rows: `GAME-HAZARDS-WATER-R003`.
- **FR-004**: Exhaust swimming.. Rows: `GAME-HAZARDS-WATER-R004`.
- **FR-005**: Enter water.. Rows: `GAME-HAZARDS-WATER-R005`.
- **FR-006**: Render water surface.. Rows: `GAME-HAZARDS-WATER-R006`.

## Success Criteria

- **SC-001**: Define water zone.. Rows: `GAME-HAZARDS-WATER-R001`.
- **SC-002**: Track drowning.. Rows: `GAME-HAZARDS-WATER-R002`.
- **SC-003**: Apply drowning damage.. Rows: `GAME-HAZARDS-WATER-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HAZARDS-WATER capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Water hazard system manages water in the world. The system handles water zones, drowning mechanics, water damage, swim exhaustion, and water zones..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HAZARDS-WATER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HAZARDS-WATER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HAZARDS-WATER-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HAZARDS-WATER-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-HAZARDS-WATER-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-HAZARDS-WATER-R006 | Section 6 | T-1006 |  |
