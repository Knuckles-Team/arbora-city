# GAME-STAR-TYPE-M — M-type star with color Red dwarf, temperature 2400-3700K, Extremely long lifespan

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: M Star
Depends-on: [GAME-STAR-GENERATION]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a M-type star. (Priority: P1)

The system m-type star: red dwarf, 2400-3700k, extremely long lifespan..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define m-type star., **Then** the system defines a m-type star with red dwarf color..
2. **Given** the system is initialized, **When** set m temperature., **Then** the system sets temperature for m-type stars..
3. **Given** the system is initialized, **When** calculate m habitable zone., **Then** the system calculates habitable zone for m-type stars..
4. **Given** the system is initialized, **When** set m radiation., **Then** the system sets radiation level for m-type stars..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define m-type star with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set m temperature with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to calculate m habitable zone with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to set m radiation with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define M-type star.. Rows: `GAME-STAR-TYPE-M-R001`.
- **FR-002**: Set M temperature.. Rows: `GAME-STAR-TYPE-M-R002`.
- **FR-003**: Calculate M habitable zone.. Rows: `GAME-STAR-TYPE-M-R003`.
- **FR-004**: Set M radiation.. Rows: `GAME-STAR-TYPE-M-R004`.
- **FR-005**: Calculate M luminosity.. Rows: `GAME-STAR-TYPE-M-R005`.
- **FR-006**: Set M lifespan.. Rows: `GAME-STAR-TYPE-M-R006`.

## Success Criteria

- **SC-001**: Define M-type star.. Rows: `GAME-STAR-TYPE-M-R001`.
- **SC-002**: Set M temperature.. Rows: `GAME-STAR-TYPE-M-R002`.
- **SC-003**: Calculate M habitable zone.. Rows: `GAME-STAR-TYPE-M-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-STAR-TYPE-M capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: stars bind to a machine drawn as a star; the analogy row is `CITY-UNIVERSE-R002`.

Owned behavior: M-type star: Red dwarf, 2400-3700K, Extremely long lifespan..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-STAR-TYPE-M-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-STAR-TYPE-M-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-STAR-TYPE-M-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-STAR-TYPE-M-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-STAR-TYPE-M-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-STAR-TYPE-M-R006 | Section 6 | T-1006 |  |
