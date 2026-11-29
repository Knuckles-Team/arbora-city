# GAME-HAZARDS-FIRE — Fire effects, fire spread, and fire damage

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Fire Hazard
Depends-on: [GAME-WEATHER-LIGHTNING](weather-lightning/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Place fire (Priority: P1)

The system the game places a fire at a location..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Render fire effect (Priority: P2)

The system the game renders fire visual effects..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!fire` is true, `fire.ts` takes the early exit `return false` and goes no further (R001).
- When `!fire` is true, `fire.ts` takes the early exit `return false` and goes no further (R002).
- When `!fire` is true, `fire.ts` takes the early exit `return false` and goes no further (R003).
- When `!fire` is true, `fire.ts` takes the early exit `return false` and goes no further (R004).

## Requirements

- **FR-001**: Place fire.. Rows: `GAME-HAZARDS-FIRE-R001`.
- **FR-002**: Spread fire.. Rows: `GAME-HAZARDS-FIRE-R002`.
- **FR-003**: Damage entities by fire.. Rows: `GAME-HAZARDS-FIRE-R003`.
- **FR-004**: Burn objects.. Rows: `GAME-HAZARDS-FIRE-R004`.
- **FR-005**: Extinguish fire.. Rows: `GAME-HAZARDS-FIRE-R005`.
- **FR-006**: Render fire effect.. Rows: `GAME-HAZARDS-FIRE-R006`.

## Success Criteria

- **SC-001**: Place fire.. Rows: `GAME-HAZARDS-FIRE-R001`.
- **SC-002**: Spread fire.. Rows: `GAME-HAZARDS-FIRE-R002`.
- **SC-003**: Damage entities by fire.. Rows: `GAME-HAZARDS-FIRE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HAZARDS-FIRE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Fire hazard system manages fire in the world. The system handles fire placement, fire spread, fire damage to entities, fire destruction of objects, and fire extinguishing..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HAZARDS-FIRE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HAZARDS-FIRE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HAZARDS-FIRE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HAZARDS-FIRE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-HAZARDS-FIRE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-HAZARDS-FIRE-R006 | Section 6 | T-1006 |  |
