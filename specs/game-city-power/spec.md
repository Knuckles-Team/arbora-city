# GAME-CITY-POWER — Power grid, power distribution, and blackout events

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: City Power
Depends-on: [GAME-ENVIRONMENT-LIGHTING](environment-lighting/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Generate power (Priority: P1)

The system the game generates power for the city grid..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Cause blackout (Priority: P2)

The system the game causes a blackout due to a specific event..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `this.state !== PowerState.Online` is true, `power.ts` takes the early exit `return` and goes no further (R001).
- When `grid.blackoutActive` is true, `distribute.ts` takes the early exit `return blocks` and goes no further (R002).
- When `this.state !== PowerState.Online` is true, `power.ts` takes the early exit `return` and goes no further (R002).
- When `this.state !== PowerState.Online` is true, `power.ts` takes the early exit `return` and goes no further (R003).

## Requirements

- **FR-001**: Generate power.. Rows: `GAME-CITY-POWER-R001`.
- **FR-002**: Distribute power.. Rows: `GAME-CITY-POWER-R002`.
- **FR-003**: Trigger blackout.. Rows: `GAME-CITY-POWER-R003`.
- **FR-004**: Restore power.. Rows: `GAME-CITY-POWER-R004`.
- **FR-005**: Darken area.. Rows: `GAME-CITY-POWER-R005`.
- **FR-006**: Cause blackout.. Rows: `GAME-CITY-POWER-R006`.

## Success Criteria

- **SC-001**: Generate power.. Rows: `GAME-CITY-POWER-R001`.
- **SC-002**: Distribute power.. Rows: `GAME-CITY-POWER-R002`.
- **SC-003**: Trigger blackout.. Rows: `GAME-CITY-POWER-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CITY-POWER capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: street power binds to fleet health as street power; the analogy row is `CITY-MAPPING-R002.2`.

Owned behavior: Power system manages the city power grid. The system handles power generation, power distribution, blackouts, power restoration, and power outages..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CITY-POWER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CITY-POWER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CITY-POWER-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CITY-POWER-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-CITY-POWER-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-CITY-POWER-R006 | Section 6 | T-1006 |  |
