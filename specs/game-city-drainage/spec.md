# GAME-CITY-DRAINAGE — Storm drains, water drainage, and flooding

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: City Drainage
Depends-on: [GAME-CITY-WATER-SYSTEM](city-water-system/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Place storm drains (Priority: P1)

The system the game places storm drains at low points..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `this.drains.length >= this.maxDrains` is true, `drainage.ts` takes the early exit `return this.drains[0]` and goes no further (R001).
- When `this.drains.length >= this.maxDrains` is true, `drainage.ts` takes the early exit `return this.drains[0]` and goes no further (R002).
- When `this.drains.length >= this.maxDrains` is true, `drainage.ts` takes the early exit `return this.drains[0]` and goes no further (R003).
- When `!drain` is true, `block.ts` takes the early exit `return false` and goes no further (R004).

## Requirements

- **FR-001**: Place storm drains.. Rows: `GAME-CITY-DRAINAGE-R001`.
- **FR-002**: Simulate drainage.. Rows: `GAME-CITY-DRAINAGE-R002`.
- **FR-003**: Detect flooding.. Rows: `GAME-CITY-DRAINAGE-R003`.
- **FR-004**: Block drains.. Rows: `GAME-CITY-DRAINAGE-R004`.

## Success Criteria

- **SC-001**: Place storm drains.. Rows: `GAME-CITY-DRAINAGE-R001`.
- **SC-002**: Simulate drainage.. Rows: `GAME-CITY-DRAINAGE-R002`.
- **SC-003**: Detect flooding.. Rows: `GAME-CITY-DRAINAGE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-CITY-DRAINAGE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Drainage system manages city water drainage. The system handles storm drain placement, water drainage simulation, flooding detection, and flood management..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-CITY-DRAINAGE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-CITY-DRAINAGE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-CITY-DRAINAGE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-CITY-DRAINAGE-R004 | Section 4 | T-1004 |  |
