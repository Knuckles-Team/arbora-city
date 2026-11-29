# GAME-CITY-CONSTRUCTION — Construction zones, construction vehicles, and road closures

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: City Construction
Depends-on: [GAME-CITY-ROADS](city-roads/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Place construction zone (Priority: P1)

The system the game places a construction zone on a road segment..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `this.zones.length >= this.maxZones` is true, `construction.ts` takes the early exit `return this.zones[0]` and goes no further (R001).
- When `!map.isRoad[idx]` is true, `place.ts` takes the early exit `return undefined` and goes no further (R001).
- When `this.zones.length >= this.maxZones` is true, `construction.ts` takes the early exit `return this.zones[0]` and goes no further (R002).
- When `map.isRoad[tileIndex] === 0` is true, `close.ts` takes the early exit `return false` and goes no further (R003).

## Requirements

- **FR-001**: Place construction zone.. Rows: `GAME-CITY-CONSTRUCTION-R001`.
- **FR-002**: Place construction vehicles.. Rows: `GAME-CITY-CONSTRUCTION-R002`.
- **FR-003**: Close road.. Rows: `GAME-CITY-CONSTRUCTION-R003`.
- **FR-004**: Progress construction.. Rows: `GAME-CITY-CONSTRUCTION-R004`.
- **FR-005**: Complete construction.. Rows: `GAME-CITY-CONSTRUCTION-R005`.

## Success Criteria

- **SC-001**: Place construction zone.. Rows: `GAME-CITY-CONSTRUCTION-R001`.
- **SC-002**: Place construction vehicles.. Rows: `GAME-CITY-CONSTRUCTION-R002`.
- **SC-003**: Close road.. Rows: `GAME-CITY-CONSTRUCTION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CITY-CONSTRUCTION capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Construction system manages construction zones. The system handles construction zone placement, construction vehicle placement, road closures, and construction progress..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CITY-CONSTRUCTION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CITY-CONSTRUCTION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CITY-CONSTRUCTION-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CITY-CONSTRUCTION-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-CITY-CONSTRUCTION-R005 | Section 5 | T-1005 |  |
