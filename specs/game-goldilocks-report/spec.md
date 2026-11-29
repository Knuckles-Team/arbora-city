# GAME-GOLDILOCKS-REPORT — Generate habitability report for a planet

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Habitability Report
Depends-on: [GAME-GOLDILOCKS-CALC]
References: none.

## User Scenarios & Testing

### User Story 1 — Habitability report summarizes all factors. (Priority: P1)

The system [game-goldilocks-calc].

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** generate input data., **Then** the system generates required input data..
2. **Given** the system is initialized, **When** perform calculation., **Then** the system performs the core calculation..
3. **Given** the system is initialized, **When** validate result., **Then** the system validates the result is within bounds..
4. **Given** the system is initialized, **When** store result., **Then** the system stores the result on the planet..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to generate input data with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to perform calculation with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to validate result with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to store result with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Generate input data.. Rows: `GAME-GOLDILOCKS-REPORT-R001`.
- **FR-002**: Perform calculation.. Rows: `GAME-GOLDILOCKS-REPORT-R002`.
- **FR-003**: Validate result.. Rows: `GAME-GOLDILOCKS-REPORT-R003`.
- **FR-004**: Store result.. Rows: `GAME-GOLDILOCKS-REPORT-R004`.
- **FR-005**: Return result.. Rows: `GAME-GOLDILOCKS-REPORT-R005`.

## Success Criteria

- **SC-001**: Generate input data.. Rows: `GAME-GOLDILOCKS-REPORT-R001`.
- **SC-002**: Perform calculation.. Rows: `GAME-GOLDILOCKS-REPORT-R002`.
- **SC-003**: Validate result.. Rows: `GAME-GOLDILOCKS-REPORT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-GOLDILOCKS-REPORT capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: planets bind to a tenant graph drawn as a planet; the analogy row is `CITY-UNIVERSE-R003`.

Owned behavior: [GAME-GOLDILOCKS-CALC].
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-GOLDILOCKS-REPORT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-GOLDILOCKS-REPORT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-GOLDILOCKS-REPORT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-GOLDILOCKS-REPORT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-GOLDILOCKS-REPORT-R005 | Section 5 | T-1005 |  |
