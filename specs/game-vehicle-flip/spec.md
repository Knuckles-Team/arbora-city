# GAME-VEHICLE-FLIP — Vehicle flip detection, flip recovery, and flip damage

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Vehicle Flip
Depends-on: [GAME-VEHICLE-DAMAGE](vehicle-damage/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect vehicle flip (Priority: P1)

The system the game detects a vehicle is flipped..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!state.recovering` is true, `vehicle-flip.ts` takes the early exit `return false` and goes no further (R001).
- When `!state.recovering` is true, `vehicle-flip.ts` takes the early exit `return false` and goes no further (R002).
- When `!state.recovering` is true, `vehicle-flip.ts` takes the early exit `return false` and goes no further (R003).
- A request to detect vehicle flip with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Detect vehicle flip.. Rows: `GAME-VEHICLE-FLIP-R001`.
- **FR-002**: Recover from flip.. Rows: `GAME-VEHICLE-FLIP-R002`.
- **FR-003**: Apply flip damage.. Rows: `GAME-VEHICLE-FLIP-R003`.

## Success Criteria

- **SC-001**: Detect vehicle flip.. Rows: `GAME-VEHICLE-FLIP-R001`.
- **SC-002**: Recover from flip.. Rows: `GAME-VEHICLE-FLIP-R002`.
- **SC-003**: Apply flip damage.. Rows: `GAME-VEHICLE-FLIP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-VEHICLE-FLIP capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: vehicles bind to ship class following the run kind; the analogy row is `CITY-VOYAGE-R002`.

Owned behavior: Flip system manages vehicle flipping. The system handles flip detection, automatic flip recovery, and flip impact damage..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-VEHICLE-FLIP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-VEHICLE-FLIP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-VEHICLE-FLIP-R003 | Section 3 | T-1003 |  |
